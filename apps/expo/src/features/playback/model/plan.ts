import { z } from 'zod';
import { readCache, writeCache, removeCache } from '@/shared/api';
const schema = z.object({
  owner: z.string(),
  ids: z.array(z.string()),
  index: z.number().int().nonnegative(),
  music: z.boolean(),
  startedAt: z.number().default(0),
});
export type PlaybackPlan = z.infer<typeof schema>;
export const readPlan = () => readCache('playback-plan', (input) => schema.parse(input));
export const savePlan = (plan: PlaybackPlan) => writeCache('playback-plan', plan);
export const clearPlan = () => removeCache('playback-plan');
