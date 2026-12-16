import { z } from 'zod';
import { database, initializeStore } from '@/shared/api';
export const downloadSchema = z.object({
  id: z.string(),
  title: z.string(),
  state: z.enum(['queued', 'active', 'paused', 'done', 'error']),
  priority: z.number(),
  uri: z.string(),
  bytes: z.number(),
  total: z.number(),
  attempt: z.number(),
  error: z.string().optional(),
});
export type Download = z.infer<typeof downloadSchema>;
const listeners = new Set<() => void>();
export const subscribeDownloads = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export async function listDownloads(): Promise<Download[]> {
  await initializeStore();
  return (
    await (
      await database()
    ).getAllAsync<{ payload: string }>('SELECT payload FROM downloads ORDER BY rowid')
  ).map((row) => downloadSchema.parse(JSON.parse(row.payload)));
}
export async function saveDownload(row: Download): Promise<void> {
  await initializeStore();
  await (
    await database()
  ).runAsync(
    'INSERT INTO downloads(id,payload) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload',
    row.id,
    JSON.stringify(row),
  );
  for (const listener of listeners) listener();
}

export async function removeDownload(id: string): Promise<void> {
  await initializeStore();
  await (await database()).runAsync('DELETE FROM downloads WHERE id=?', id);
  for (const listener of listeners) listener();
}
