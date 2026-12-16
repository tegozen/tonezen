import { useEffect } from 'react';
import { useSegments,router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useSession } from './SessionProvider';
const consumed=new Set<string>();
export function NavigationGate() {
  const {session,ready}=useSession();const segments=useSegments();
  useEffect(()=>{
    if(!ready)return;
    if(!session && segments[0]!=='auth')router.replace('/auth');
    if(session && (segments[0]==='auth'||!segments.length))router.replace('/(tabs)/books');
  },[session,ready,segments]);
  useEffect(()=>{
    if(!ready||!session)return;
    async function consume(response:Notifications.NotificationResponse|null) {
      if(!response)return;
      const data=response.notification.request.content.data;
      if(data.owner!==session?.user.id || consumed.has(response.notification.request.identifier))return;
      consumed.add(response.notification.request.identifier);
      await Notifications.clearLastNotificationResponseAsync();router.navigate('/(tabs)/profile');router.push('/book-watch');
    }
    void Notifications.getLastNotificationResponseAsync().then(consume);
    const sub=Notifications.addNotificationResponseReceivedListener(response=>{void consume(response)});
    return ()=>sub.remove();
  },[session?.user.id,ready]);
  return null;
}
