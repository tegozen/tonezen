import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { serverConfig } from './config';
import { secureStorage } from './secureStorage';
let client:ReturnType<typeof createClient>|undefined;
export function supabase() {
  if(!client) {const config=serverConfig();client=createClient(config.url,config.key,{auth:{storage:secureStorage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});}
  return client;
}
