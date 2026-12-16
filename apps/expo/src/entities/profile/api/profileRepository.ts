import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import { supabase, accessToken, readCache, writeCache } from '@/shared/api';
import { serverConfig } from '@/shared/config';
const schema = z.object({
  user_id: z.string(),
  display_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  updated_at: z.string(),
});
export const cachedProfile = (owner: string) =>
  readCache('profile:' + owner, (input) => schema.parse(input));
export async function refreshProfile(owner: string): Promise<void> {
  await accessToken();
  const result = await supabase()
    .from('user_profiles')
    .select('user_id,display_name,avatar_url,updated_at')
    .eq('user_id', owner)
    .maybeSingle();
  if (result.error) throw result.error;
  if (result.data) await writeCache('profile:' + owner, schema.parse(result.data));
}
export async function updateProfile(name: string, avatarUrl?: string): Promise<void> {
  await accessToken();
  const { data } = await supabase().auth.getSession();
  if (!data.session) throw new Error('Требуется вход');
  const owner = data.session.user.id;
  const existing = await cachedProfile(owner);
  const avatar = avatarUrl ?? existing?.avatar_url ?? null;
  const auth = await supabase().auth.updateUser({
    data: { display_name: name, avatar_url: avatar },
  });
  if (auth.error) throw auth.error;
  const row = {
    user_id: owner,
    display_name: name,
    avatar_url: avatar,
    updated_at: new Date().toISOString(),
  };
  const result = await supabase().from('user_profiles').upsert(row, { onConflict: 'user_id' });
  if (result.error) throw result.error;
  await writeCache('profile:' + owner, row);
}
export async function selectAvatar(name: string): Promise<void> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });
  if (result.canceled) return;
  const asset = result.assets[0];
  if (!asset) return;
  const resized = await manipulateAsync(asset.uri, [{ resize: { width: 512, height: 512 } }], {
    compress: 0.85,
    format: SaveFormat.JPEG,
  });
  const file = new File(resized.uri);
  try {
    await accessToken();
    const { data } = await supabase().auth.getSession();
    if (!data.session) throw new Error('Требуется вход');
    const path = data.session.user.id + '/avatar.jpg';
    const upload = await supabase()
      .storage.from('avatars')
      .upload(path, await file.arrayBuffer(), { contentType: 'image/jpeg', upsert: true });
    if (upload.error) throw upload.error;
    await updateProfile(name, serverConfig().url + '/storage/v1/object/public/avatars/' + path);
  } finally {
    if (file.exists) file.delete();
  }
}
