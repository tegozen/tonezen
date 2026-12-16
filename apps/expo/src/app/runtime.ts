import { writeCache } from '../data/store';
import * as Notifications from 'expo-notifications';
import { refreshProfile } from '../data/profileRepository';
import { subscribeProfile } from '../data/profileEvents';
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../data/remote/client';
import { activeOwner,bindOwner } from '../data/progressRepository';
import { syncProgress } from '../data/progressSync';
import { refreshCatalog } from '../data/catalogRepository';
import { checkBooks } from '../data/bookWatchRepository';
import { restoreDownloads,pump } from '../data/downloads/queue';
import { stop,persistPosition } from '../playback/commands';
import { dataEvents } from '../data/events';
import { queryClient } from './queryClient';
let syncing:Promise<void>|undefined;
export function refreshAll():Promise<void> {
  syncing ??= (async()=>{
    const network=await NetInfo.fetch();if(!network.isConnected || network.isInternetReachable===false)return;
    const owner=await activeOwner();
    const results=await Promise.allSettled([refreshCatalog(),owner==='local'?Promise.resolve():syncProgress(owner),owner==='local'?Promise.resolve():refreshProfile(owner),pump()]);
    const failed=results.find(result=>result.status==='rejected');
    if(!failed)await writeCache('last-sync:'+owner,Date.now());
    await queryClient.invalidateQueries();
    if(failed?.status==='rejected')throw failed.reason;
  })().finally(()=>{syncing=undefined});return syncing;
}
export async function startRuntime(onSession:(session:Session|null)=>void,onError:(error:string)=>void):Promise<()=>void> {
  await Notifications.setNotificationChannelAsync('default',{name:'Новые книги',importance:Notifications.AndroidImportance.DEFAULT});
  const client=supabase();let disposed=false;let session:Session|null=null;let initialized=false;let binding=Promise.resolve();
  const report=(error:unknown)=>{if(!disposed)onError(error instanceof Error?error.message:'Не удалось обновить библиотеку')};
  let unbindProfile:(()=>void)|undefined;
  let channel:ReturnType<typeof client.channel>|undefined;
  function bind(next:Session|null) {
    binding=binding.then(async()=>{
      if(disposed)return;
      const previous=session?.user.id;const nextId=next?.user.id;
      if((previous!==undefined && previous!==nextId) || await activeOwner()!==(nextId ?? 'local'))await stop();
      session=next;await bindOwner(nextId ?? 'local');if(disposed)return;
      onSession(next);initialized=true;
      if(next)void client.realtime.setAuth(next.access_token).catch(report);
      if(previous===nextId)return;
      unbindProfile?.();
      if(channel)await client.removeChannel(channel);
      if(nextId) {
        unbindProfile=subscribeProfile(nextId);
        channel=client.channel('tonezen:'+nextId)
          .on('postgres_changes',{event:'*',schema:'public',table:'audiobook_progress',filter:'user_id=eq.'+nextId},()=>{void refreshAll().catch(report)})
          .on('postgres_changes',{event:'*',schema:'public',table:'cycles'},()=>{void refreshAll().catch(report)})
          .on('postgres_changes',{event:'*',schema:'public',table:'books'},()=>{void refreshAll().catch(report)})
          .on('postgres_changes',{event:'*',schema:'public',table:'tracks'},()=>{void refreshAll().catch(report)}).subscribe();
        void checkBooks(nextId).then(()=>queryClient.invalidateQueries({queryKey:['watches',nextId]})).catch(report);
      }
      void refreshAll().catch(report);
    }).catch(report);
  }
  const initial=await client.auth.getSession();bind(initial.data.session);await binding;
  if(!initialized)throw new Error('Не удалось открыть локальные данные приложения');
  const auth=client.auth.onAuthStateChange((_event,next)=>{bind(next)});
  const network=NetInfo.addEventListener(state=>{if(state.isConnected && state.isInternetReachable!==false)void refreshAll().catch(report)});
  const app=AppState.addEventListener('change',state=>{if(state==='active')void refreshAll().catch(report);else void persistPosition().catch(report)});
  const events=dataEvents.subscribe(kind=>{
    void queryClient.invalidateQueries({queryKey:[kind==='profile'?'profile':'progress']});
    if(kind==='local-progress')void refreshAll().catch(report);
  });
  void restoreDownloads().catch(report);
  return ()=>{disposed=true;auth.data.subscription.unsubscribe();network();app.remove();events();unbindProfile?.();if(channel)void client.removeChannel(channel)};
}
