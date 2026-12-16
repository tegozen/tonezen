import NetInfo from '@react-native-community/netinfo';
import { supabase } from './supabase';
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
  const { data } = await supabase().auth.getSession();
  const session = data.session;
  if (!session) return;
  if ((session.expires_at ?? 0) * 1000 > Date.now() + 60000) return session.access_token;
  const net = await NetInfo.fetch();
  if (!net.isConnected || net.isInternetReachable === false) return session.access_token;
  refreshing ??= supabase()
    .auth.refreshSession()
    .then((result) => {
      if (result.error) throw new Error('Не удалось обновить сессию. Повторите подключение позже.');
      return result.data.session?.access_token;
    })
    .finally(() => {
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
  const token = await accessToken();
  if (expectedOwner) {
    const current = (await supabase().auth.getSession()).data.session;
    if (current?.user.id !== expectedOwner || current.access_token !== token)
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
