import { registerRefresh, dataEvents, queryClient } from '@/shared/lib';
import { writeCache, supabase } from '@/shared/api';
import { serverConfig } from '@/shared/config/serverConfig';
import { readOfflineSession, rememberSession } from '@/shared/auth';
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

async function serverReachable(): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(serverConfig().url + '/api/v1/health', {
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export function refreshAll(): Promise<void> {
  syncing ??= (async () => {
    // A LAN/loopback Tonezen server works even without public Internet.
    if (!(await serverReachable())) return;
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
  const offline = await readOfflineSession();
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
  // The local identity is restored before any network/auth refresh. A server
  // outage or expired access token must never switch cached users to /auth.
  if (offline) {
    bind(offline);
  } else {
    try {
      const initial = await client.auth.getSession();
      if (initial.data.session) {
        await rememberSession(initial.data.session);
        bind(initial.data.session);
      } else {
        bind(null);
      }
    } catch (error) {
      backgroundFailure(error);
      bind(null);
    }
  }
  await binding;
  if (!initialized) throw new Error('Не удалось открыть локальные данные приложения');
  const auth = client.auth.onAuthStateChange((event, next) => {
    if (event === 'INITIAL_SESSION') return; // Resolved explicitly above.
    if (next) {
      void rememberSession(next).catch(report);
      bind(next);
    } else if (event === 'SIGNED_OUT') {
      // A failed refresh also emits SIGNED_OUT. Only explicit logout clears
      // our offline identity; never equate a failed request with logout.
      void readOfflineSession()
        .then((retained) => bind(retained))
        .catch(report);
    }
  });
  let reconnecting: Promise<void> | undefined;
  function reconnect(): Promise<void> {
    reconnecting ??= (async () => {
      const retained = session;
      if (!retained || !(await serverReachable())) return;
      // Do not resurrect a session after explicit logout while reconnecting.
      const saved = await readOfflineSession();
      if (!saved || saved.user.id !== retained.user.id) return;
      // When GoTrue discarded an expired token during an outage, use the
      // locally retained refresh token when the server becomes reachable.
      const current = await client.auth.getSession();
      if (!current.data.session) {
        const result = await client.auth.setSession({
          access_token: saved.access_token,
          refresh_token: saved.refresh_token,
        });
        if (result.data.session) {
          await rememberSession(result.data.session);
          bind(result.data.session);
        }
      }
      await refreshAll();
    })().finally(() => {
      reconnecting = undefined;
    });
    return reconnecting;
  }
  const network = NetInfo.addEventListener((state) => {
    if (state.isConnected !== false) void reconnect().catch(backgroundFailure);
  });
  const app = AppState.addEventListener('change', (state) => {
    if (state === 'active') void reconnect().catch(backgroundFailure);
    else void persistPosition().catch(backgroundFailure);
  });
  const events = dataEvents.subscribe((kind) => {
    void queryClient.invalidateQueries({ queryKey: [kind === 'profile' ? 'profile' : 'progress'] });
    if (kind === 'local-progress') {
      // A playback checkpoint does not change catalog, profile or downloads.
      void activeOwner()
        .then((owner) => (owner === 'local' ? undefined : syncProgress(owner)))
        .catch(backgroundFailure);
    }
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
