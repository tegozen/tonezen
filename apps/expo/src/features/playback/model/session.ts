import TrackPlayer, { Event, PlaybackState } from '@rntp/player';
import { checkpoint } from './checkpoints';
import { advance, advanceAutomatically, pause, persistPosition, seekTo } from './commands';
import { readPlan } from './plan';
import { playbackError } from './state';
TrackPlayer.registerPlaybackSession(() => {
  TrackPlayer.setupPlayer({
    contentType: 'speech',
    progressSync: { intervalSeconds: 15 },
    android: { wakeMode: 'local', taskRemovedBehavior: 'continue', autoStartJs: true },
  });
  TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, ({ mediaId, position, timestamp }) =>
    checkpoint(mediaId, position, timestamp),
  );
  TrackPlayer.addEventListener(Event.PlaybackStateChanged, async ({ state }) => {
    if (state === PlaybackState.Ended) {
      try {
        await advanceAutomatically();
      } catch (error) {
        playbackError(
          error instanceof Error ? error.message : 'Не удалось включить следующую главу',
        );
      }
    }
  });
  TrackPlayer.addEventListener(Event.PlaybackError, ({ code, message }) => {
    console.warn('[Tonezen playback error]', code, message);
    playbackError('Не удалось воспроизвести аудиофайл');
    return persistPosition();
  });
  TrackPlayer.registerRemoteHandlers({
    pause: async () => {
      await pause();
    },
    seek: async (command) => {
      await seekTo(command.position);
    },
    next: async () => {
      if ((await readPlan())?.music) await advance();
    },
    previous: async () => {
      if ((await readPlan())?.music) await advance(-1);
    },
  });
});
