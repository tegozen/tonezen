import NetInfo from '@react-native-community/netinfo';
import { supabase } from './supabase';
import { readOfflineSession, rememberSession } from '../auth/offlineSession';
import { serverConfig } from '../config/serverConfig';
export class HttpError extends Error {
  constructor(
    public status: number,
    public payload: unknown,
  ) {
    super(
      status === 401
        ? 'Требуется вход'
        : status === 409
          ? 'Прогресс изменён на другом устройстве'
          : 'Ошибка сервера: ' + status,
    );
  }
}
let refreshing: Promise<string | undefined> | undefined;
export async function accessToken(): Promise<string | undefined> {
  const retained = await readOfflineSession();
  const network = await NetInfo.fetch();
  // Offline app navigation/playback must not force a GoTrue refresh. The
  // retained access token is only used for remote requests when available.
  if (network.isConnected === false)
    return retained?.access_token;

  // GoTrue may have discarded its own storage while the backend was down.
  // Restore that session on reconnect rather than treating this as logout.
  refreshing ??= (async () => {
    const auth = supabase().auth;
    const result = await auth.getSession();
    let session = result.data.session;
    if (!session && retained) {
      const restored = await auth.setSession({
        access_token: retained.access_token,
        refresh_token: retained.refresh_token,
      });
      if (restored.error) throw restored.error;
      session = restored.data.session;
    }
    if (session && (session.expires_at ?? 0) * 1000 <= Date.now() + 60000) {
      const refreshed = await auth.refreshSession();
      if (refreshed.error) throw refreshed.error;
      session = refreshed.data.session;
    }
    if (session) await rememberSession(session);
    return session?.access_token;
  })().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}
export async function request(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST',
  expectedOwner?: string,
): Promise<unknown> {
  const config = serverConfig();
  // Public catalog and authentication bootstrap must remain available when
  // the previous user's JWT expired or cannot be refreshed.
  const anonymous =
    path.startsWith('/catalog/') ||
    path === '/auth/signup' ||
    path === '/auth/password/recovery' ||
    path === '/auth/invite/verify';
  const token = anonymous ? undefined : await accessToken();
  if (expectedOwner) {
    const current = await readOfflineSession();
    if (current?.user.id !== expectedOwner || !token)
      throw new Error('Учётная запись изменилась');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(config.url + '/api/v1' + path, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const payload: unknown = await response.json();
    if (!response.ok) throw new HttpError(response.status, payload);
    return payload;
  } finally {
    clearTimeout(timeout);
  }
}
