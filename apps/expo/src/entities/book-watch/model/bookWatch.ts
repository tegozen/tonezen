import { z } from 'zod';
export const watchQuerySchema = z.object({
  provider: z.enum(['baza_knig', 'allbookerka']),
  query: z.string(),
  enabled: z.boolean(),
});
export const watchSchema = z.object({
  id: z.string(),
  cycle_id: z.string(),
  display_title: z.string(),
  enabled: z.boolean(),
  queries: z.array(watchQuerySchema),
});
export const eventSchema = z.object({
  id: z.string(),
  watch_id: z.string(),
  kind: z.string(),
  title: z.string(),
  status: z.string(),
  read_at: z.string().nullable(),
  first_seen_at: z.string(),
  links: z.array(z.object({ provider: z.string(), url: z.string() })),
});
export const watchSnapshotSchema = z.object({
  watches: z.array(watchSchema),
  events: z.array(eventSchema),
  unread_count: z.number(),
});
export type Watch = z.infer<typeof watchSchema>;
export type WatchSnapshot = z.infer<typeof watchSnapshotSchema>;
