import 'react-native-url-polyfill/auto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseSchema } from './supabaseSchema';
import { createClient } from '@supabase/supabase-js';
import { serverConfig } from '../config/serverConfig';
import sessionStorage from 'expo-sqlite/kv-store';
let client: SupabaseClient<SupabaseSchema> | undefined;
export function supabase() {
  if (!client) {
    const config = serverConfig();
    client = createClient<SupabaseSchema>(config.url, config.key, {
      auth: {
        storage: sessionStorage,
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
