import { z } from 'zod';
import { supabase } from '../api/supabase';
import { request, HttpError } from '../api/http';
import { FormError } from '../lib/fieldErrors';
import { rememberSession, clearOfflineSession } from './offlineSession';
export async function login(email: string, password: string): Promise<void> {
  const { error, data } = await supabase().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (
    error &&
    (error.code === 'invalid_credentials' ||
      (error.status === 400 && /^invalid login credentials$/i.test(error.message)))
  )
    throw new FormError({ password: 'Неверная почта или пароль' });
  if (error) throw error;
  if (data.session) await rememberSession(data.session);
}
export async function signup(
  email: string,
  password: string,
  invite: string,
  name: string,
): Promise<void> {
  if (password.length < 12) throw new FormError({ password: 'Не менее 12 символов' });
  await request('/auth/signup', {
    email: email.trim().toLowerCase(),
    password,
    invite_code: invite,
    display_name: name,
  });
  await login(email, password);
}
export async function logout(): Promise<void> {
  // Clear offline access explicitly on user-initiated logout, never on network failure.
  await clearOfflineSession();
  const { error } = await supabase().auth.signOut({ scope: 'local' });
  if (error) throw error;
}
export async function saveProfile(name: string): Promise<void> {
  const { error } = await supabase().auth.updateUser({ data: { display_name: name } });
  if (error) throw error;
}
export const recoverPassword = (email: string) => request('/auth/password/recovery', { email });
export async function changePassword(currentPassword: string, password: string) {
  try {
    return await request('/auth/password', { current_password: currentPassword, password });
  } catch (error) {
    if (
      error instanceof HttpError &&
      error.status === 401 &&
      typeof error.payload === 'object' &&
      error.payload !== null &&
      'error' in error.payload &&
      error.payload.error === 'Current password is incorrect'
    )
      throw new FormError({ current: 'Неверный текущий пароль' });
    throw error;
  }
}

export async function verifyInvite(code: string): Promise<void> {
  const result = z
    .object({ valid: z.boolean() })
    .parse(await request('/auth/invite/verify', { code }));
  if (!result.valid) throw new FormError({ invite: 'Код приглашения не найден' });
}
