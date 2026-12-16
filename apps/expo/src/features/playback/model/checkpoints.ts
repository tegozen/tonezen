import { activeOwner } from '@/shared/auth';
import { writeProgress, cachedCatalog } from '@/entities/library/index.runtime';
import { readPlan } from './plan';
let writes: Promise<void> = Promise.resolve();
const latest = new Map<string, number>();
export function checkpoint(
  mediaId: string,
  seconds: number,
  timestamp = Date.now(),
): Promise<void> {
  if (!Number.isFinite(seconds) || seconds < 0) return Promise.resolve();
  const operation = writes.then(async () => {
    const plan = await readPlan();
    if (
      !plan ||
      timestamp < plan.startedAt ||
      (!plan.music && (await activeOwner()) !== plan.owner)
    )
      return;
    if (plan.ids[plan.index] !== mediaId) return;
    const track = (await cachedCatalog()).tracks.find((item) => item.id === mediaId);
    if (!track) return;
    const key = plan.music ? track.id : track.book_id;
    if (timestamp < (latest.get(key) ?? 0)) return;
    await writeProgress(
      plan.owner,
      track.book_id,
      track.id,
      Math.max(1, seconds * 1000),
      plan.music,
    );
    latest.set(key, timestamp);
  });
  writes = operation.catch(() => undefined);
  return operation;
}
