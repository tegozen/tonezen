import { dataEvents } from '@/shared/lib';
import { z } from 'zod';
import { database, initializeStore } from '@/shared/api';
import { remoteProgressSchema, conflicts } from './progress';
import type { Progress, RemoteProgress } from './progress';
let mutations: Promise<unknown> = Promise.resolve();
function locked<T>(action: () => Promise<T>): Promise<T> {
  const operation = mutations.then(action);
  mutations = operation.catch(() => undefined);
  return operation;
}
const progressSchema = z.object({
  owner: z.string(),
  bookId: z.string(),
  trackId: z.string(),
  positionMs: z.number(),
  revision: z.number(),
  server: remoteProgressSchema.optional(),
  pending: z.boolean(),
  edit: z.number(),
  updatedAt: z.number(),
});
async function read(owner: string, bookId: string): Promise<Progress | undefined> {
  await initializeStore();
  const row = await (
    await database()
  ).getFirstAsync<{ payload: string }>(
    'SELECT payload FROM progress_v2 WHERE owner=? AND book_id=?',
    owner,
    bookId,
  );
  return row ? progressSchema.parse(JSON.parse(row.payload)) : undefined;
}
async function put(head: Progress): Promise<void> {
  await (
    await database()
  ).runAsync(
    'INSERT INTO progress_v2(owner,book_id,payload) VALUES (?,?,?) ON CONFLICT(owner,book_id) DO UPDATE SET payload=excluded.payload',
    head.owner,
    head.bookId,
    JSON.stringify(head),
  );
}
export async function progressFor(owner: string): Promise<Progress[]> {
  await initializeStore();
  const rows = await (
    await database()
  ).getAllAsync<{ payload: string }>('SELECT payload FROM progress_v2 WHERE owner=?', owner);
  return rows.map((row) => progressSchema.parse(JSON.parse(row.payload)));
}
export function writeProgress(
  owner: string,
  bookId: string,
  trackId: string,
  positionMs: number,
  music = false,
): Promise<void> {
  return locked(async () => {
    const key = music ? trackId : bookId;
    const scope = music ? 'music-local' : owner;
    const head = await read(scope, key);
    await put({
      owner: scope,
      bookId: key,
      trackId,
      positionMs: Math.max(0, Math.floor(positionMs)),
      revision: head?.revision ?? 0,
      server: head?.server,
      pending: !music && owner !== 'local',
      edit: (head?.edit ?? 0) + 1,
      updatedAt: Date.now(),
    });
    dataEvents.emit('local-progress');
  });
}
export function applyRemote(owner: string, remote: RemoteProgress): Promise<void> {
  return locked(async () => {
    const head = await read(owner, remote.book_id);
    if (head?.server && head.server.revision > remote.revision) return;
    if (head?.pending) {
      await put({ ...head, server: remote });
      return;
    }
    await put({
      owner,
      bookId: remote.book_id,
      trackId: remote.track_id,
      positionMs: remote.position_ms,
      revision: remote.revision,
      server: remote,
      pending: false,
      edit: head?.edit ?? 0,
      updatedAt: Date.parse(remote.updated_at),
    });
  });
}
export function acknowledge(owner: string, sent: Progress, remote: RemoteProgress): Promise<void> {
  return locked(async () => {
    const current = await read(owner, sent.bookId);
    if (!current) return;
    if (current.server && current.server.revision > remote.revision) return;
    await put(
      current.edit === sent.edit
        ? {
            ...current,
            trackId: remote.track_id,
            positionMs: remote.position_ms,
            revision: remote.revision,
            server: remote,
            pending: false,
          }
        : { ...current, revision: remote.revision, server: remote },
    );
  });
}
/** A server reset can remove a previously acknowledged row. Keep the local
 * position and pending edits, but allow re-creating the remote row at revision 0. */
export function resetMissingRemote(owner: string, bookId: string): Promise<void> {
  return locked(async () => {
    const head = await read(owner, bookId);
    if (!head?.pending) return;
    await put({ ...head, revision: 0, server: undefined });
  });
}

export function chooseProgress(
  owner: string,
  bookId: string,
  choice: 'device' | 'cloud',
): Promise<void> {
  return locked(async () => {
    const head = await read(owner, bookId);
    if (!head?.server) return;
    const server = head.server;
    await put({
      ...head,
      trackId: choice === 'cloud' ? server.track_id : head.trackId,
      positionMs: choice === 'cloud' ? server.position_ms : head.positionMs,
      revision: server.revision,
      pending: choice === 'device',
      edit: head.edit + 1,
      updatedAt: Date.now(),
    });
  });
}
export async function autoFlushable(owner: string): Promise<Progress[]> {
  return (await progressFor(owner)).filter((head) => head.pending && !conflicts(head));
}
