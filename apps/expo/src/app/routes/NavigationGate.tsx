import { useEffect } from 'react';
import { useSegments, router } from 'expo-router';
import * as Notifications from '@/shared/notifications';
import { useSession } from '@/shared/auth';

const consumed = new Set<string>();
export function NavigationGate() {
  const { session, ready } = useSession();
  const segments = useSegments();
  const owner = session?.user.id;
  useEffect(() => {
    if (!ready) return;
    if (!session && segments[0] !== 'auth') router.replace('/auth');
    if (session && (segments[0] === 'auth' || !segments.length)) router.replace('/(tabs)/music');
  }, [session, ready, segments]);
  useEffect(() => {
    if (!ready || !owner) return;
    async function consume(response: Notifications.NotificationResponse | null) {
      if (!response) return;
      const data = response.notification.request.content.data;
      if (data?.owner !== owner || consumed.has(response.notification.request.identifier)) return;
      consumed.add(response.notification.request.identifier);
      await Notifications.clearLastNotificationResponseAsync();
      router.navigate('/(tabs)/profile');
      router.push('/(tabs)/profile/book-watch');
    }
    void Notifications.getLastNotificationResponseAsync().then(consume);
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      void consume(response);
    });
    return () => sub.remove();
  }, [owner, ready]);
  return null;
}
