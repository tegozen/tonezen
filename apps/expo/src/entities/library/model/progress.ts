import { z } from 'zod';
import type { CatalogTrack } from './catalog';
export const remoteProgressSchema = z.object({
  book_id: z.string(),
  track_id: z.string(),
  position_ms: z.number().nonnegative(),
  revision: z.coerce.number().int().nonnegative(),
  updated_at: z.string(),
});
export type RemoteProgress = z.infer<typeof remoteProgressSchema>;
export interface Progress {
  owner: string;
  bookId: string;
  trackId: string;
  positionMs: number;
  revision: number;
  server?: RemoteProgress;
  pending: boolean;
  edit: number;
  updatedAt: number;
}
export function conflicts(head: Progress): boolean {
  const server = head.server;
  if (!server) return false;
  if (server.track_id === head.trackId) return server.position_ms - head.positionMs >= 30000;
  return server.revision > (head.revision || server.revision);
}
export function resumeTarget(
  tracks: CatalogTrack[],
  head: Progress | undefined,
): { track: CatalogTrack; positionMs: number } | undefined {
  const first = tracks[0];
  if (!first) return;
  const index = head ? tracks.findIndex((t) => t.id === head.trackId) : -1;
  const track = tracks[index] ?? first;
  const positionMs = index >= 0 ? (head?.positionMs ?? 0) : 0;
  const next = tracks[index + 1];
  if (index >= 0 && next && track.duration_ms && positionMs / track.duration_ms >= 0.95)
    return { track: next, positionMs: 0 };
  return { track, positionMs };
}
export function listenedPercent(tracks: CatalogTrack[], head: Progress | undefined): number {
  if (!head) return 0;
  const index = tracks.findIndex((t) => t.id === head.trackId);
  if (index < 0) return 0;
  const total = tracks.reduce((n, t) => n + (t.duration_ms ?? 0), 0);
  const listened =
    tracks.slice(0, index).reduce((n, t) => n + (t.duration_ms ?? 0), 0) + head.positionMs;
  return total > 0 ? Math.min(100, Math.floor((listened / total) * 100)) : 0;
}
