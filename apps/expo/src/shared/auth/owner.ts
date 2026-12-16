import { z } from 'zod';
import { readCache, writeCache } from '../api/cache';
export async function activeOwner(): Promise<string> {
  return (await readCache('active-owner', (input) => z.string().parse(input))) ?? 'local';
}
export async function bindOwner(owner: string): Promise<void> {
  await writeCache('active-owner', owner);
}
