import { readCache } from '@/shared/api';
import { serverConfig } from '@/shared/config';
import { z } from 'zod';
import { Text, View, Image, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Notifications from '@/shared/notifications';
import { useSession, logout } from '@/shared/auth';

import { useAction, requestRefresh } from '@/shared/lib';
import { useProgress } from '@/entities/library/index.runtime';
import { useWatches } from '@/entities/book-watch/index.runtime';
import { cachedProfile } from '@/entities/profile';
import { confirm } from '@/features/playback/index.runtime';
import { Page, Button, Card, IconButton, ScreenHeader, SettingsRow, useUi } from '@/shared/ui';
export default function ProfileScreen() {
  const ui = useUi();
  const { session } = useSession();
  const action = useAction();
  const heads = useProgress();
  const watches = useWatches();
  const owner = session?.user.id ?? '';
  const server = useQuery({
    queryKey: ['server-health'],
    queryFn: async () => {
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
    },
    refetchInterval: 30000,
    retry: false,
  });
  const profile = useQuery({
    queryKey: ['profile', owner],
    queryFn: async () => (await cachedProfile(owner)) ?? null,
    enabled: !!owner,
  });
  const lastSync = useQuery({
    queryKey: ['last-sync', owner],
    queryFn: async () =>
      (await readCache('last-sync:' + owner, (input) => z.number().parse(input))) ?? null,
  });
  return (
    <Page
      edges={['top']}
      header={
        <ScreenHeader
          title="Профиль"
          trailing={
            <Text style={ui.muted}>
              {server.data ? '● Сервер доступен' : '● Сервер недоступен'}
            </Text>
          }
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Настройки аккаунта"
        onPress={() => router.push('/(tabs)/profile/account')}
      >
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {profile.data?.avatar_url ? (
            <Image source={{ uri: profile.data.avatar_url }} style={ui.avatar} />
          ) : (
            <View style={[ui.avatar, { alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={ui.title}>Т</Text>
            </View>
          )}
          <View style={ui.grow}>
            <Text style={ui.heading}>
              {profile.data?.display_name ||
                (typeof session?.user.user_metadata.display_name === 'string'
                  ? session.user.user_metadata.display_name
                  : 'Слушатель')}
            </Text>
            <Text style={ui.muted}>{session?.user.email}</Text>
            {session?.user.created_at ? (
              <Text style={ui.muted}>
                Участник с {new Date(session.user.created_at).toLocaleDateString('ru-RU')}
              </Text>
            ) : null}
          </View>
          <IconButton
            icon="chevron-forward"
            label="Аккаунт"
            onPress={() => router.push('/(tabs)/profile/account')}
          />
        </Card>
      </Pressable>
      <Text style={ui.muted}>СТАТУС СИНХРОНИЗАЦИИ</Text>
      <View style={ui.card}>
        <Text style={ui.heading}>Аудиокниги</Text>
        <Text style={ui.muted}>
          {lastSync.data
            ? 'Обновлено: ' + new Date(lastSync.data).toLocaleString('ru-RU')
            : 'Синхронизация ещё не выполнялась'}
        </Text>
        <Text style={ui.muted}>
          Ожидает: {heads.data?.filter((head) => head.pending).length ?? 0}
        </Text>
        <Button
          secondary
          title="Синхронизировать"
          disabled={action.isPending}
          onPress={() => action.mutate(requestRefresh)}
        />
      </View>
      <Text style={ui.muted}>НАСТРОЙКИ</Text>
      <Card style={{ gap: 0 }}>
        <SettingsRow
          title="Оформление"
          subtitle="Темы и режим интерфейса"
          icon="color-palette-outline"
          onPress={() => router.push('/(tabs)/profile/appearance')}
        />
        <View style={ui.separator} />
        <SettingsRow
          title="Хранилище"
          subtitle="Офлайн-файлы на устройстве"
          icon="folder-outline"
          onPress={() => router.push('/(tabs)/profile/storage')}
        />
        <View style={ui.separator} />
        <SettingsRow
          title="Новые книги"
          subtitle="Отслеживание продолжений циклов"
          icon="notifications-outline"
          badge={watches.data?.unread_count}
          onPress={() => router.push('/(tabs)/profile/book-watch')}
        />
        <View style={ui.separator} />
        <SettingsRow
          title="Уведомления"
          subtitle="Разрешить уведомления о книгах"
          icon="notifications-circle-outline"
          onPress={() =>
            action.mutate(async () => {
              const result = await Notifications.requestPermissionsAsync();
              if (!result.granted) throw new Error('Уведомления отключены в настройках устройства');
            })
          }
        />
      </Card>
      <Button
        secondary
        title="Выйти"
        onPress={() =>
          action.mutate(async () => {
            if (await confirm('Выйти из аккаунта?', 'Файлы и прогресс останутся на устройстве.'))
              await logout();
          })
        }
      />
    </Page>
  );
}
