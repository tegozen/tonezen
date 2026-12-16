import { z } from 'zod';
import { request, HttpError } from '@/shared/api';
import { remoteProgressSchema } from '../model/progress';
import { activeOwner } from '@/shared/auth';
import { acknowledge, applyRemote, autoFlushable, progressFor } from '../model/progressRepository';
let running: Promise<void> | undefined;
export function syncProgress(owner: string): Promise<void> {
  if (owner === 'local') return Promise.resolve();
  if (running) return running.catch(() => undefined).then(() => syncProgress(owner));
  running = perform(owner).finally(() => {
    running = undefined;
  });
  return running;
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
    for (let attempt = 0; attempt < 2; attempt++) {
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
        else break;
        if (!(await autoFlushable(owner)).some((item) => item.bookId === head.bookId)) break;
      }
    }
  }
}
