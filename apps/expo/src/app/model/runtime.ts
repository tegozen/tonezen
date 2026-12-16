import { registerRefresh, dataEvents, queryClient } from '@/shared/lib';
import { writeCache, supabase } from '@/shared/api';
import { setNotificationChannelAsync, AndroidImportance } from '@/shared/notifications';
import { refreshProfile, subscribeProfile } from '@/entities/profile';
import NetInfo from '@react-native-community/netinfo';
import { AppState, Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { activeOwner, bindOwner } from '@/shared/auth';

import { syncProgress, refreshCatalog } from '@/entities/library/index.runtime';
import { checkBooks } from '@/entities/book-watch/index.runtime';
import { restoreDownloads, pump } from '@/entities/download/index.runtime';
import { stop, persistPosition } from '@/features/playback/index.runtime';
let syncing: Promise<void> | undefined;
export function refreshAll(): Promise<void> {
  syncing ??= (async () => {
    const network = await NetInfo.fetch();
    if (!network.isConnected || network.isInternetReachable === false) return;
    const owner = await activeOwner();
    const results = await Promise.allSettled([
      refreshCatalog(),
      owner === 'local' ? Promise.resolve() : syncProgress(owner),
      owner === 'local' ? Promise.resolve() : refreshProfile(owner),
      pump(),
    ]);
    const failed = results.find((result) => result.status === 'rejected');
    if (!failed) await writeCache('last-sync:' + owner, Date.now());
    await queryClient.invalidateQueries();
    if (failed?.status === 'rejected') throw failed.reason;
  })().finally(() => {
    syncing = undefined;
  });
  return syncing;
}
export async function startRuntime(
  onSession: (session: Session | null) => void,
  onError: (error: string) => void,
): Promise<() => void> {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync('default', {
      name: 'Новые книги',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const unregisterRefresh = registerRefresh(refreshAll);
  const client = supabase();
  let disposed = false;
  let session: Session | null = null;
  let initialized = false;
  let binding = Promise.resolve();
  const report = (error: unknown) => {
    if (!disposed)
      onError(error instanceof Error ? error.message : 'Не удалось обновить библиотеку');
  };
  const backgroundFailure = (error: unknown) => {
    // Background jobs retain cached/pending data and retry on the next trigger.
    if (__DEV__)
      console.warn('[Tonezen background]', error instanceof Error ? error.name : 'UnknownError');
  };
  let unbindProfile: (() => void) | undefined;
  let channel: ReturnType<typeof client.channel> | undefined;
  function bind(next: Session | null) {
    binding = binding
      .then(async () => {
        if (disposed) return;
        const previous = session?.user.id;
        const nextId = next?.user.id;
        if (
          (previous !== undefined && previous !== nextId) ||
          (await activeOwner()) !== (nextId ?? 'local')
        )
          await stop();
        session = next;
        await bindOwner(nextId ?? 'local');
        if (disposed) return;
        onSession(next);
        initialized = true;
        if (next) void client.realtime.setAuth(next.access_token).catch(backgroundFailure);
        if (previous === nextId) return;
        unbindProfile?.();
        if (channel) await client.removeChannel(channel);
        if (nextId) {
          unbindProfile = subscribeProfile(nextId);
          channel = client
            .channel('tonezen:' + nextId)
            .on(
              'postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: 'audiobook_progress',
                filter: 'user_id=eq.' + nextId,
              },
              () => {
                void refreshAll().catch(backgroundFailure);
              },
            )
            .on('postgres_changes', { event: '*', schema: 'public', table: 'cycles' }, () => {
              void refreshAll().catch(backgroundFailure);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, () => {
              void refreshAll().catch(backgroundFailure);
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'tracks' }, () => {
              void refreshAll().catch(backgroundFailure);
            })
            .subscribe();
          void checkBooks(nextId)
            .then(() => queryClient.invalidateQueries({ queryKey: ['watches', nextId] }))
            .catch(backgroundFailure);
        }
        void refreshAll().catch(backgroundFailure);
      })
      .catch(report);
  }
  const initial = await client.auth.getSession();
  bind(initial.data.session);
  await binding;
  if (!initialized) throw new Error('Не удалось открыть локальные данные приложения');
  const auth = client.auth.onAuthStateChange((_event, next) => {
    bind(next);
  });
  const network = NetInfo.addEventListener((state) => {
    if (state.isConnected && state.isInternetReachable !== false)
      void refreshAll().catch(backgroundFailure);
  });
  const app = AppState.addEventListener('change', (state) => {
    if (state === 'active') void refreshAll().catch(backgroundFailure);
    else void persistPosition().catch(backgroundFailure);
  });
  const events = dataEvents.subscribe((kind) => {
    void queryClient.invalidateQueries({ queryKey: [kind === 'profile' ? 'profile' : 'progress'] });
    if (kind === 'local-progress') void refreshAll().catch(backgroundFailure);
  });
  void restoreDownloads().catch(backgroundFailure);
  return () => {
    unregisterRefresh();
    disposed = true;
    auth.data.subscription.unsubscribe();
    network();
    app.remove();
    events();
    unbindProfile?.();
    if (channel) void client.removeChannel(channel);
  };
}
