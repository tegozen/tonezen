import { recoverNativeDownloads } from './recoverDownloads';
import { nativeTasks, attachTransfer, failTransfer } from './nativeTransfers';
import { createDownloadTask } from '@kesha-antonov/react-native-background-downloader';
import { Directory, File, Paths } from 'expo-file-system';
import NetInfo from '@react-native-community/netinfo';
import { z } from 'zod';
import { request } from '@/shared/api';
import { listDownloads, saveDownload, removeDownload } from '../model/downloadStorage';
interface DownloadableTrack {
  id: string;
  title: string | null;
  filename: string;
}
export const priority = { USER: 0, PLAY: 1, PREFETCH: 2, BULK: 3 };
const hooks = { settle, pump };
const tasks = nativeTasks;
let starting = false;
let restored = false;
let recovery: Promise<void> | undefined;
const waiters = new Map<
  string,
  { resolve: (uri: string) => void; reject: (error: Error) => void }[]
>();
function settle(id: string, uri?: string, error?: Error) {
  for (const waiter of waiters.get(id) ?? []) {
    if (uri) waiter.resolve(uri);
    else waiter.reject(error ?? new Error('Загрузка отменена'));
  }
  waiters.delete(id);
}
const supportedAudioExtensions = new Set(['mp3', 'm4a', 'aac', 'wav', 'flac', 'ogg', 'opus']);

function audioExtension(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase() ?? '';
  return supportedAudioExtensions.has(extension) ? extension : 'mp3';
}

export async function localFile(id: string, filename?: string): Promise<string | undefined> {
  const row = (await listDownloads()).find((item) => item.id === id);
  if (row?.state !== 'done') return undefined;
  const file = new File(row.uri);
  if (!file.exists) return undefined;
  // Old downloads were saved as .audio regardless of format. Restore the
  // original extension before handing local URLs to the native media player.
  if (filename && row.uri.endsWith('.audio')) {
    const updated = new File(row.uri.slice(0, -'audio'.length) + audioExtension(filename));
    await file.move(updated);
    await saveDownload({ ...row, uri: updated.uri });
    return updated.uri;
  }
  return row.uri;
}
export async function enqueue(track: DownloadableTrack, rank: number): Promise<void> {
  if (await localFile(track.id, track.filename)) return;
  const network = await NetInfo.fetch();
  if (!network.isConnected || network.isInternetReachable === false) {
    if (rank === priority.USER) throw new Error('Нет сети');
    if (rank === priority.PREFETCH) return;
  }
  const existing = (await listDownloads()).find((row) => row.id === track.id);
  if (existing && ['active', 'paused', 'queued'].includes(existing.state)) {
    await saveDownload({ ...existing, priority: Math.min(rank, existing.priority) });
    await pump();
    return;
  }
  const directory = new Directory(Paths.document, 'downloads');
  directory.create({ intermediates: true, idempotent: true });
  await saveDownload({
    id: track.id,
    title: track.title ?? track.filename,
    state: 'queued',
    priority: rank,
    uri: new File(directory, `${track.id}.${audioExtension(track.filename)}`).uri,
    bytes: 0,
    total: 0,
    attempt: 0,
  });
  await pump();
}
export async function awaitFile(track: DownloadableTrack): Promise<string> {
  const uri = await localFile(track.id, track.filename);
  if (uri) return uri;
  const network = await NetInfo.fetch();
  if (!network.isConnected || network.isInternetReachable === false)
    throw new Error('Нет сети. Глава не скачана.');
  await enqueue(track, priority.PLAY);
  const now = await localFile(track.id, track.filename);
  if (now) return now;
  const current = (await listDownloads()).find((row) => row.id === track.id);
  if (current?.state === 'error') throw new Error(current.error ?? 'Ошибка загрузки');
  if (current?.state === 'paused') await controlDownload(track.id, 'resume');
  return new Promise((resolve, reject) => {
    const list = waiters.get(track.id) ?? [];
    list.push({ resolve, reject });
    waiters.set(track.id, list);
    void listDownloads()
      .then((rows) => {
        const row = rows.find((item) => item.id === track.id);
        if (row?.state === 'done') settle(track.id, row.uri);
        if (row?.state === 'error')
          settle(track.id, undefined, new Error(row.error ?? 'Ошибка загрузки'));
      })
      .catch((error) =>
        settle(track.id, undefined, error instanceof Error ? error : new Error('Ошибка загрузки')),
      );
  });
}
export async function pump(): Promise<void> {
  if (!restored) {
    await restoreDownloads();
    return;
  }
  if (starting || [...tasks.values()].some((task) => task.state !== 'PAUSED')) return;
  starting = true;
  try {
    const network = await NetInfo.fetch();
    if (!network.isConnected || network.isInternetReachable === false) return;
    const row = (await listDownloads())
      .filter((item) => item.state === 'queued')
      .sort((a, b) => a.priority - b.priority)[0];
    if (!row) return;
    try {
      const payload = z
        .object({ urls: z.array(z.object({ track_id: z.string(), url: z.string().url() })) })
        .parse(await request('/downloads/sign', { track_ids: [row.id] }));
      const url = payload.urls.find((item) => item.track_id === row.id)?.url;
      if (!url) throw new Error('Не удалось получить ссылку');
      const partial = new File(row.uri + '.part');
      if (partial.exists) partial.delete();
      await saveDownload({ ...row, state: 'active', error: undefined });
      const task = createDownloadTask({ id: row.id, url, destination: row.uri + '.part' });
      attachTransfer(task, row, hooks, url);
      task.start();
    } catch (error) {
      await failTransfer(row, error instanceof Error ? error.message : 'Ошибка загрузки', hooks);
    }
  } finally {
    starting = false;
  }
  if (!tasks.size && (await listDownloads()).some((row) => row.state === 'queued')) void pump();
}
export function restoreDownloads(): Promise<void> {
  recovery ??= recoverNativeDownloads(hooks)
    .then(async () => {
      restored = true;
      await pump();
    })
    .catch((error) => {
      recovery = undefined;
      throw error;
    });
  return recovery;
}
export async function controlDownload(
  id: string,
  action: 'pause' | 'resume' | 'remove',
): Promise<void> {
  const row = (await listDownloads()).find((item) => item.id === id);
  if (!row) return;
  const task = tasks.get(id);
  if (action === 'pause') {
    if (task) await task.pause();
    await saveDownload({ ...row, state: 'paused' });
    await pump();
    return;
  }
  if (action === 'resume') {
    if (task) {
      await task.resume();
      await saveDownload({ ...row, state: 'active' });
    } else {
      await saveDownload({ ...row, state: 'queued', error: undefined, attempt: 0 });
      await pump();
    }
    return;
  }
  tasks.delete(id);
  if (task) await task.stop();
  for (const uri of [row.uri, row.uri + '.part']) {
    const file = new File(uri);
    if (file.exists) file.delete();
  }
  await removeDownload(id);
  settle(id);
  await pump();
}
