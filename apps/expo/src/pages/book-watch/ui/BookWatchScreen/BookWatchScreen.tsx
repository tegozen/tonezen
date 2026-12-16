import { Stack } from 'expo-router';
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useAction } from '@/shared/lib';
import {
  useWatches,
  checkBooks,
  refreshWatches,
  markEventsRead,
} from '@/entities/book-watch/index.runtime';
import { useSession } from '@/shared/auth';

import { Page, Button, ChoiceChip, ActionMenu, useUi } from '@/shared/ui';
export default function BookWatchScreen() {
  const ui = useUi();
  const { session } = useSession();
  const { data: snapshot } = useWatches();
  const action = useAction();
  const [filter, setFilter] = useState('active');
  const owner = session?.user.id ?? '';
  const events = (snapshot?.events ?? []).filter(
    (event) =>
      filter === 'all' ||
      (filter === 'errors' && event.kind === 'provider_error') ||
      (event.kind === 'book' && event.status === filter),
  );
  return (
    <Page
      onRefresh={() => action.mutate(() => refreshWatches(owner))}
      refreshing={action.isPending}
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <ActionMenu
              actions={[
                { title: 'Обновить', onPress: () => action.mutate(() => refreshWatches(owner)) },
                {
                  title: 'Проверить новые книги',
                  onPress: () => action.mutate(() => checkBooks(owner)),
                },
                {
                  title: 'Отметить всё прочитанным',
                  disabled: !snapshot?.unread_count,
                  onPress: () =>
                    action.mutate(() =>
                      markEventsRead(
                        owner,
                        snapshot?.events
                          .filter((event) => !event.read_at)
                          .map((event) => event.id) ?? [],
                      ),
                    ),
                },
              ]}
            />
          ),
        }}
      />
      <Text style={ui.muted}>Новинки ваших циклов и результаты проверки сайтов.</Text>
      <View style={ui.row}>
        {(
          [
            ['active', 'Активные'],
            ['completed', 'Выполненные'],
            ['errors', 'Ошибки'],
            ['all', 'Все'],
          ] as const
        ).map(([key, title]) => (
          <ChoiceChip
            key={key}
            title={title}
            selected={filter === key}
            onPress={() => setFilter(key)}
          />
        ))}
      </View>
      {!events.length ? <Text style={ui.muted}>Для выбранного фильтра событий нет.</Text> : null}
      {events.map((event) => (
        <View key={event.id} style={ui.card}>
          <Text style={ui.heading}>{event.title}</Text>
          <Text style={ui.muted}>
            {event.kind === 'provider_error'
              ? 'Ошибка проверки'
              : event.status === 'completed'
                ? 'Книга появилась в каталоге'
                : event.read_at
                  ? 'Прочитано'
                  : 'Новое событие'}{' '}
            · {new Date(event.first_seen_at).toLocaleDateString('ru-RU')}
          </Text>
          {event.links.map((link) => (
            <Button
              secondary
              key={link.provider + link.url}
              title={link.provider === 'baza_knig' ? 'База книг' : 'Аудиокниги'}
              onPress={() =>
                action.mutate(async () => {
                  if (!/^https?:\/\//.test(link.url)) throw new Error('Некорректная ссылка');
                  await Linking.openURL(link.url);
                })
              }
            />
          ))}
          {!event.read_at ? (
            <Button
              secondary
              title="Прочитано"
              onPress={() => action.mutate(() => markEventsRead(owner, [event.id]))}
            />
          ) : null}
        </View>
      ))}
    </Page>
  );
}
