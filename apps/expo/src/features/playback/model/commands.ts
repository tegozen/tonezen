import TrackPlayer, { PlayerCommand, PlaybackState } from '@rntp/player';
import { cachedCatalog } from '@/entities/library/index.runtime';
import { activeOwner } from '@/shared/auth';

import { awaitFile, enqueue, localFile, priority } from '@/entities/download/index.runtime';
import { checkpoint } from './checkpoints';
import { readPlan, savePlan, clearPlan } from './plan';
import type { PlaybackPlan } from './plan';
import { playbackError } from './state';
let generation = 0;
let commits: Promise<void> = Promise.resolve();
function commit(action: () => Promise<void>): Promise<void> {
  const operation = commits.then(action);
  commits = operation.catch(() => undefined);
  return operation;
}
export async function persistPosition(): Promise<void> {
  if (TrackPlayer.getPlaybackState() === PlaybackState.Idle) return;
  const item = TrackPlayer.getActiveMediaItem();
  if (item?.mediaId) await checkpoint(item.mediaId, TrackPlayer.getProgress().position);
}
async function start(
  plan: PlaybackPlan,
  positionMs: number,
  version: number,
  allowSkip: boolean,
): Promise<void> {
  const catalog = await cachedCatalog();
  let index = plan.index;
  for (; index < plan.ids.length; index++) {
    const track = catalog.tracks.find((item) => item.id === plan.ids[index]);
    if (!track) throw new Error('Глава отсутствует в каталоге');
    let uri: string;
    try {
      uri = (await localFile(track.id, track.filename)) ?? (await awaitFile(track));
    } catch (error) {
      if (plan.music && allowSkip && index + 1 < plan.ids.length) {
        positionMs = 0;
        continue;
      }
      throw error;
    }
    if (version !== generation) return;
    await commit(async () => {
      if (version !== generation) return;
      await savePlan({ ...plan, index, startedAt: Date.now() });
      if (version !== generation) return;
      TrackPlayer.setCommands({
        capabilities: plan.music
          ? [
              PlayerCommand.PlayPause,
              PlayerCommand.Seek,
              PlayerCommand.Next,
              PlayerCommand.Previous,
            ]
          : [PlayerCommand.PlayPause, PlayerCommand.Seek],
      });
      TrackPlayer.setMediaItems([
        {
          mediaId: track.id,
          url: uri,
          title: track.title ?? track.filename,
          artist: track.artist ?? undefined,
        },
      ]);
      TrackPlayer.seekTo(positionMs / 1000);
      TrackPlayer.play();
      await checkpoint(track.id, Math.max(0.001, positionMs / 1000));
    });
    if (version !== generation) return;
    const next = catalog.tracks.find((item) => item.id === plan.ids[index + 1]);
    if (next) void enqueue(next, priority.PREFETCH).catch(() => undefined);
    return;
  }
  throw new Error('Нет доступных аудиофайлов');
}
export async function playQueue(
  ids: string[],
  index: number,
  positionMs: number,
  music = false,
  allowSkip = false,
): Promise<void> {
  const version = ++generation;
  await persistPosition();
  TrackPlayer.pause();
  const owner = await activeOwner();
  playbackError(undefined);
  try {
    await start(
      { owner, ids, index, music, startedAt: Date.now() },
      positionMs,
      version,
      allowSkip,
    );
  } catch (error) {
    playbackError(error instanceof Error ? error.message : 'Ошибка воспроизведения');
    throw error;
  }
}
export async function advance(direction = 1): Promise<void> {
  const plan = await readPlan();
  if (!plan) return;
  const index = plan.index + direction;
  if (index < 0) {
    if (plan.music) await playQueue(plan.ids, plan.ids.length - 1, 0, true, true);
    return;
  }
  if (index >= plan.ids.length) {
    if (plan.music) {
      await playQueue(plan.ids, 0, 0, true, true);
      return;
    }
    await persistPosition();
    TrackPlayer.pause();
    return;
  }
  await playQueue(plan.ids, index, 0, plan.music, plan.music);
}
export async function pause(): Promise<void> {
  ++generation;
  TrackPlayer.pause();
  await persistPosition();
}
export async function resume(): Promise<void> {
  ++generation;
  playbackError(undefined);
  TrackPlayer.play();
  await persistPosition();
}
export async function stop(): Promise<void> {
  ++generation;
  TrackPlayer.pause();
  await persistPosition();
  await commit(async () => {
    TrackPlayer.setMediaItems([]);
    await clearPlan();
  });
}
export async function seekBy(seconds: number): Promise<void> {
  ++generation;
  const item = TrackPlayer.getActiveMediaItem();
  if (!item?.mediaId) return;
  const progress = TrackPlayer.getProgress();
  const target = Math.max(0, Math.min(progress.duration || Infinity, progress.position + seconds));
  TrackPlayer.seekTo(target);
  await checkpoint(item.mediaId, target);
}
export function setSpeed(speed: number): Promise<void> {
  TrackPlayer.setPlaybackSpeed(speed);
  return Promise.resolve();
}

export async function seekTo(seconds: number): Promise<void> {
  ++generation;
  const item = TrackPlayer.getActiveMediaItem();
  if (!item?.mediaId) return;
  const duration = TrackPlayer.getProgress().duration;
  const target = Math.max(0, Math.min(duration || Infinity, seconds));
  TrackPlayer.seekTo(target);
  await checkpoint(item.mediaId, target);
}

export async function advanceAutomatically(): Promise<void> {
  const version = generation;
  const item = TrackPlayer.getActiveMediaItem();
  if (!item || TrackPlayer.getPlaybackState() !== PlaybackState.Ended) return;
  await persistPosition();
  if (
    version !== generation ||
    TrackPlayer.getActiveMediaItem()?.mediaId !== item.mediaId ||
    TrackPlayer.getPlaybackState() !== PlaybackState.Ended
  )
    return;
  await advance();
}
