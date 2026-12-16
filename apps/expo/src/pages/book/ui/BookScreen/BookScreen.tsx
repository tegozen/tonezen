import { Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useAction, formatTime } from '@/shared/lib';
import {
  useCatalog,
  useProgress,
  bookTracks,
  writeProgress,
} from '@/entities/library/index.runtime';
import {
  useDownloads,
  enqueue,
  priority,
  controlDownload,
} from '@/entities/download/index.runtime';
import { activeOwner } from '@/shared/auth';
import {
  playBook,
  markBook,
  playbackDecisions,
  confirm,
  pause,
  resume,
} from '@/features/playback/index.runtime';
import { useActiveMediaItem, useIsPlaying } from '@rntp/player';
import { Button, TrackRow, ActionMenu, useUi } from '@/shared/ui';
export default function BookScreen() {
  const ui = useUi();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: catalog } = useCatalog();
  const { data: downloads } = useDownloads();
  const { data: heads } = useProgress();
  const action = useAction();
  const current = useActiveMediaItem();
  const playing = useIsPlaying();
  const tracks = catalog ? bookTracks(catalog, id) : [];
  const head = heads?.find((row) => row.bookId === id);
  const active = tracks.some((track) => track.id === current?.mediaId);
  const headIndex = tracks.findIndex((track) => track.id === head?.trackId);
  const isListened =
    tracks.length > 0 &&
    headIndex === tracks.length - 1 &&
    (head?.positionMs ?? 0) >= (tracks.at(-1)?.duration_ms ?? Infinity) * 0.95;
  const localIds = new Set(downloads?.filter((row) => row.state === 'done').map((row) => row.id));
  return (
    <View style={ui.screen}>
      <Stack.Screen
        options={{
          title: 'Главы',
          headerRight: () => (
            <ActionMenu
              actions={[
                ...(tracks.some((track) => !localIds.has(track.id))
                  ? [
                      {
                        title: 'Скачать книгу',
                        onPress: () =>
                          action.mutate(async () => {
                            for (const track of tracks)
                              if (!localIds.has(track.id)) await enqueue(track, priority.USER);
                          }),
                      },
                    ]
                  : []),
                {
                  title: isListened ? 'Отметить непрослушанным' : 'Отметить прослушанным',
                  onPress: () =>
                    action.mutate(async () => {
                      if (!catalog) return;
                      if (
                        isListened &&
                        !(await confirm(
                          'Сбросить прогресс?',
                          'Книга будет отмечена непрослушанной.',
                        ))
                      )
                        return;
                      await markBook(catalog, id, !isListened);
                    }),
                },
                ...(tracks.some((track) => localIds.has(track.id))
                  ? [
                      {
                        title: 'Удалить загрузки',
                        destructive: true,
                        onPress: () =>
                          action.mutate(async () => {
                            if (await confirm('Удалить аудиофайлы?', 'Прогресс сохранится.'))
                              for (const track of tracks) await controlDownload(track.id, 'remove');
                          }),
                      },
                    ]
                  : []),
              ]}
            />
          ),
        }}
      />
      <FlashList
        contentInsetAdjustmentBehavior="never"
        data={tracks}
        keyExtractor={(track) => track.id}
        contentContainerStyle={ui.content}
        ListHeaderComponent={
          <View style={ui.stack}>
            {catalog &&
            !(
              headIndex === tracks.length - 1 &&
              (head?.positionMs ?? 0) >= (tracks.at(-1)?.duration_ms ?? Infinity) * 0.95
            ) ? (
              <Button
                title={
                  active
                    ? playing
                      ? 'Пауза'
                      : 'Продолжить'
                    : head?.positionMs
                      ? `Продолжить · ${tracks.find((track) => track.id === head.trackId)?.title ?? 'Глава'} · ${formatTime(head.positionMs / 1000)}`
                      : 'Воспроизвести'
                }
                disabled={action.isPending}
                onPress={() =>
                  action.mutate(() =>
                    active
                      ? playing
                        ? pause()
                        : resume()
                      : playBook(catalog, id, playbackDecisions),
                  )
                }
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={<Text style={ui.muted}>В книге нет глав.</Text>}
        renderItem={({ item: track, index }) => (
          <TrackRow
            track={track}
            download={downloads?.find((row) => row.id === track.id)}
            progress={
              head
                ? index < headIndex
                  ? 100
                  : head.trackId === track.id && track.duration_ms
                    ? Math.min(100, Math.floor((head.positionMs / track.duration_ms) * 100))
                    : 0
                : 0
            }
            onPlay={() => {
              if (catalog) action.mutate(() => playBook(catalog, id, playbackDecisions, track.id));
            }}
            onDownload={() => action.mutate(() => enqueue(track, priority.USER))}
            onRemove={() =>
              action.mutate(async () => {
                if (
                  !(await confirm(
                    'Удалить загрузку?',
                    'Файл будет удалён с устройства. Прогресс прослушивания сохранится.',
                  ))
                )
                  return;
                await controlDownload(track.id, 'remove');
              })
            }
            onUnmark={() =>
              action.mutate(async () => {
                if (
                  !(await confirm(
                    'Сбросить прогресс главы?',
                    'Текущая позиция прослушивания главы будет сброшена.',
                  ))
                )
                  return;
                await writeProgress(await activeOwner(), id, track.id, 0);
              })
            }
            onMark={() =>
              action.mutate(async () => {
                if (
                  !(await confirm(
                    'Отметить главу прослушанной?',
                    'Текущая позиция главы изменится на её конец.',
                  ))
                )
                  return;
                await writeProgress(await activeOwner(), id, track.id, track.duration_ms ?? 1);
              })
            }
          />
        )}
      />
    </View>
  );
}
