import { z } from 'zod';
import { request, HttpError } from '@/shared/api';
import { remoteProgressSchema } from '../model/progress';
import { activeOwner } from '@/shared/auth';
import { acknowledge, applyRemote, autoFlushable, progressFor, resetMissingRemote } from '../model/progressRepository';
interface PendingSync {
  promise: Promise<void>;
  rerun: boolean;
}
const activeSyncs = new Map<string, PendingSync>();

// Several checkpoints may arrive while a request is in flight. Coalesce them
// into one trailing pass, instead of recursively queuing one HTTP pull per tap.
export function syncProgress(owner: string): Promise<void> {
  if (owner === 'local') return Promise.resolve();
  const active = activeSyncs.get(owner);
  if (active) {
    active.rerun = true;
    return active.promise;
  }
  const operation: PendingSync = { promise: Promise.resolve(), rerun: false };
  operation.promise = (async () => {
    try {
      do {
        operation.rerun = false;
        await perform(owner);
      } while (operation.rerun && (await validOwner(owner)));
    } finally {
      activeSyncs.delete(owner);
    }
  })();
  activeSyncs.set(owner, operation);
  return operation.promise;
}
async function validOwner(owner: string) {
  return (await activeOwner()) === owner;
}
async function perform(owner: string): Promise<void> {
  if (!(await validOwner(owner))) return;
  const pulled = z
    .object({ progress: z.array(remoteProgressSchema) })
    .parse(await request('/progress/audiobooks', undefined, 'GET', owner));
  if (!(await validOwner(owner))) return;
  for (const remote of pulled.progress) await applyRemote(owner, remote);
  // Every flush is preceded by a successful pull for this owner.
  for (const head of await autoFlushable(owner)) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!(await validOwner(owner))) return;
      const latest = (await progressFor(owner)).find((item) => item.bookId === head.bookId);
      if (!latest?.pending) break;
      try {
        const result = z.object({ progress: remoteProgressSchema }).parse(
          await request(
            '/progress/audiobooks/' + encodeURIComponent(head.bookId),
            {
              track_id: latest.trackId,
              position_ms: latest.positionMs,
              base_revision: latest.server?.revision ?? 0,
            },
            'PUT',
            owner,
          ),
        );
        if (await validOwner(owner)) await acknowledge(owner, latest, result.progress);
        break;
      } catch (error) {
        if (!(error instanceof HttpError) || error.status !== 409) throw error;
        const conflict = z
          .object({ progress: remoteProgressSchema.optional() })
          .parse(error.payload);
        if (!(await validOwner(owner))) return;
        if (conflict.progress) await applyRemote(owner, conflict.progress);
        else await resetMissingRemote(owner, head.bookId);
        if (!(await autoFlushable(owner)).some((item) => item.bookId === head.bookId)) break;
      }
    }
  }
}
