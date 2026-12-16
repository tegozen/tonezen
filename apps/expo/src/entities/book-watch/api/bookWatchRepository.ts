import { z } from 'zod';
import * as Notifications from '@/shared/notifications';
import { watchSnapshotSchema } from '../model/bookWatch';
import type { Watch, WatchSnapshot } from '../model/bookWatch';
import { request, readCache, writeCache } from '@/shared/api';
export async function cachedWatches(owner: string): Promise<WatchSnapshot> {
  return (
    (await readCache('watches:' + owner, (input) => watchSnapshotSchema.parse(input))) ?? {
      watches: [],
      events: [],
      unread_count: 0,
    }
  );
}
export async function refreshWatches(owner: string): Promise<WatchSnapshot> {
  const remote = watchSnapshotSchema.parse(await request('/book-watch', undefined, 'GET', owner));
  const pending =
    (await readCache('watch-read:' + owner, (input) => z.array(z.string()).parse(input))) ?? [];
  if (pending.length) {
    for (let offset = 0; offset < pending.length; offset += 500)
      await request(
        '/book-watch/events/read',
        { event_ids: pending.slice(offset, offset + 500) },
        'POST',
        owner,
      );
    await writeCache('watch-read:' + owner, []);
  }
  const snapshot = {
    ...remote,
    events: remote.events.map((event) =>
      pending.includes(event.id) ? { ...event, read_at: new Date().toISOString() } : event,
    ),
  };
  snapshot.unread_count = snapshot.events.filter((event) => !event.read_at).length;
  await writeCache('watches:' + owner, snapshot);
  const notified =
    (await readCache('watch-notified:' + owner, (input) => z.array(z.string()).parse(input))) ?? [];
  const permissions = await Notifications.getPermissionsAsync();
  for (const event of snapshot.events) {
    if (notified.includes(event.id)) continue;
    if (permissions.granted && !event.read_at)
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Новые книги', body: event.title, data: { owner, eventId: event.id } },
        trigger: null,
      });
    notified.push(event.id);
    await writeCache('watch-notified:' + owner, notified);
  }
  return snapshot;
}
export async function checkBooks(owner: string): Promise<void> {
  await refreshWatches(owner);
  const response = z
    .object({ job: z.object({ id: z.string(), status: z.string() }) })
    .parse(await request('/book-watch/checks', {}, 'POST', owner));
  for (const delay of [1000, 2000, 4000, 8000, 16000]) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    const job = z
      .object({ job: z.object({ status: z.string() }) })
      .parse(
        await request(
          '/book-watch/checks/' + encodeURIComponent(response.job.id),
          undefined,
          'GET',
          owner,
        ),
      );
    if (['completed', 'failed'].includes(job.job.status)) {
      await refreshWatches(owner);
      return;
    }
  }
}
export async function markEventsRead(owner: string, ids: string[]): Promise<void> {
  const previous =
    (await readCache('watch-read:' + owner, (input) => z.array(z.string()).parse(input))) ?? [];
  await writeCache('watch-read:' + owner, [...new Set([...previous, ...ids])]);
  const snapshot = await cachedWatches(owner);
  snapshot.events = snapshot.events.map((event) =>
    ids.includes(event.id) ? { ...event, read_at: new Date().toISOString() } : event,
  );
  snapshot.unread_count = snapshot.events.filter((event) => !event.read_at).length;
  await writeCache('watches:' + owner, snapshot);
  try {
    await refreshWatches(owner);
  } catch {
    /* Pending read markers remain available offline. */
  }
}
export async function saveWatch(
  owner: string,
  cycleId: string,
  input: Omit<Watch, 'id' | 'cycle_id'>,
): Promise<void> {
  const snapshot = await refreshWatches(owner);
  const watch = snapshot.watches.find((row) => row.cycle_id === cycleId);
  if (!watch) throw new Error('Настройки цикла недоступны');
  await request('/book-watch/watches/' + encodeURIComponent(watch.id), input, 'PUT', owner);
  await writeCache('watches:' + owner, {
    ...snapshot,
    watches: snapshot.watches.map((row) => (row.id === watch.id ? { ...row, ...input } : row)),
  });
}
