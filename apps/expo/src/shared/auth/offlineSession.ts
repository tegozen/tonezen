import type { Session } from '@supabase/supabase-js';
import sessionStorage from 'expo-sqlite/kv-store';
import { z } from 'zod';
import { readCache, removeCache, writeCache } from '../api/cache';
import { serverConfig } from '../config/serverConfig';

const sessionKey = 'authenticated-session.v1';
const logoutKey = 'tonezen.auth.explicit-logout';
const schema = z
  .object({
    access_token: z.string().min(1),
    refresh_token: z.string().min(1),
    token_type: z.string(),
    user: z.object({ id: z.string().min(1) }).passthrough(),
  })
  .passthrough();
let updates: Promise<void> = Promise.resolve();

function parseSession(input: unknown): Session {
  return schema.parse(input) as unknown as Session;
}

// A server-verified login is the authority for local offline access. An expired
// token does not erase the last known identity or its offline library.
export async function readOfflineSession(): Promise<Session | null> {
  await updates;
  if ((await sessionStorage.getItem(logoutKey)) === '1') return null;
  const stored = await readCache(sessionKey, parseSession).catch(() => undefined);
  if (stored) return stored;
  // Migrate old Supabase-only sessions before GoTrue can discard an expired
  // token in a disconnected cold start.
  const host = new URL(serverConfig().url).hostname.split('.')[0];
  const legacy = await sessionStorage.getItem(`sb-${host}-auth-token`);
  if (!legacy) return null;
  try {
    const saved = parseSession(JSON.parse(legacy) as unknown);
    await rememberSession(saved);
    return saved;
  } catch {
    return null;
  }
}

export function rememberSession(session: Session): Promise<void> {
  updates = updates.catch(() => undefined).then(async () => {
    await writeCache(sessionKey, session);
    await sessionStorage.removeItem(logoutKey);
  });
  return updates;
}

export function clearOfflineSession(): Promise<void> {
  updates = updates.catch(() => undefined).then(async () => {
    // The marker prevents a sign-out callback from re-importing the old
    // Supabase token before GoTrue finishes deleting its own saved session.
    await sessionStorage.setItem(logoutKey, '1');
    await removeCache(sessionKey);
  });
  return updates;
}
