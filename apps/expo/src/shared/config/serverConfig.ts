export function serverConfig() {
  const url = process.env.EXPO_PUBLIC_TONEZEN_URL?.replace(/\/$/, '');
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key)
    throw new Error('Укажите адрес сервера и публичный ключ Supabase в настройках окружения');
  return { url, key };
}
