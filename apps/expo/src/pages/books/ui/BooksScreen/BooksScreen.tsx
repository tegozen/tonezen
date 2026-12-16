import { useAction, requestRefresh } from '@/shared/lib';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { CycleCard } from '../CycleCard/CycleCard';
import { listenedPercent } from '@/entities/library';
import { bookTracks, useCatalog, useProgress } from '@/entities/library/index.runtime';
import { router, useLocalSearchParams } from 'expo-router';
import { useDownloads } from '@/entities/download/index.runtime';
import { playCycle, playbackDecisions, pause, resume } from '@/features/playback/index.runtime';
import { useActiveMediaItem, useIsPlaying } from '@rntp/player';
import { Field, ScreenHeader, IconButton, useUi } from '@/shared/ui';
export default function BooksScreen() {
  const ui = useUi();
  const catalog = useCatalog();
  const downloads = useDownloads();
  const heads = useProgress();
  const action = useAction({ invalidate: false });
  const refreshAction = useAction({ invalidate: false });
  const current = useActiveMediaItem();
  const playing = useIsPlaying();
  const params = useLocalSearchParams<{ downloaded?: string; recent?: string }>();
  const [search, setSearch] = useState('');
  const offline = params.downloaded === 'true';
  const recent = params.recent === 'true';
  const cycles = useMemo(() => {
    const rows = (catalog.data?.cycles ?? []).filter(
      (cycle) =>
        cycle.title.toLowerCase().includes(search.toLowerCase()) &&
        (!offline ||
          cycle.books.some((book) =>
            (catalog.data?.tracks ?? []).some(
              (track) =>
                track.book_id === book.id &&
                downloads.data?.some((row) => row.id === track.id && row.state === 'done'),
            ),
          )),
    );
    if (recent)
      rows.sort(
        (a, b) =>
          Math.max(
            0,
            ...(heads.data ?? [])
              .filter((h) => b.books.some((book) => book.id === h.bookId))
              .map((h) => h.updatedAt),
          ) -
          Math.max(
            0,
            ...(heads.data ?? [])
              .filter((h) => a.books.some((book) => book.id === h.bookId))
              .map((h) => h.updatedAt),
          ),
      );
    return rows;
  }, [catalog.data, downloads.data, heads.data, search, offline, recent]);
  return (
    <SafeAreaView edges={['top']} style={ui.screen}>
      <ScreenHeader>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={ui.grow}>
            <Field
              label="Поиск по циклам"
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
          </View>
          <IconButton
            icon="options-outline"
            label="Фильтры и сортировка"
            onPress={() =>
              router.push({
                pathname: '/library-filter',
                params: { downloaded: String(offline), recent: String(recent) },
              })
            }
          />
        </View>
      </ScreenHeader>
      <FlashList
        contentInsetAdjustmentBehavior="never"
        data={cycles}
        numColumns={2}
        keyExtractor={(item) => item.id}
        contentContainerStyle={ui.content}
        refreshing={refreshAction.isPending}
        onRefresh={() => refreshAction.mutate(requestRefresh)}
        ListEmptyComponent={
          <Text style={ui.muted}>
            {catalog.isPending
              ? 'Загрузка библиотеки…'
              : 'Книг пока нет. Обновите каталог или измените фильтр.'}
          </Text>
        }
        renderItem={({ item, index }) => {
          const tracks = (catalog.data?.tracks ?? []).filter((track) =>
            item.books.some((book) => book.id === track.book_id),
          );
          const percent = item.books.length
            ? Math.floor(
                item.books.reduce(
                  (total, book) =>
                    total +
                    listenedPercent(
                      catalog.data ? bookTracks(catalog.data, book.id) : [],
                      heads.data?.find((head) => head.bookId === book.id),
                    ),
                  0,
                ) / item.books.length,
              )
            : 0;
          const downloaded =
            tracks.length > 0 &&
            tracks.every((track) =>
              downloads.data?.some((row) => row.id === track.id && row.state === 'done'),
            );
          return (
            <CycleCard
              index={index}
              title={item.title}
              count={item.books.length}
              resumeLabel={
                heads.data
                  ?.filter(
                    (head) =>
                      head.positionMs > 0 && item.books.some((book) => book.id === head.bookId),
                  )
                  .sort((a, b) => b.updatedAt - a.updatedAt)
                  .map((head) => item.books.find((book) => book.id === head.bookId)?.title)[0]
              }
              percent={percent}
              downloaded={downloaded}
              disabled={action.isPending}
              active={tracks.some((track) => track.id === current?.mediaId)}
              playing={playing}
              onOpen={() =>
                router.push({ pathname: '/(tabs)/books/cycle/[id]', params: { id: item.id } })
              }
              onPlay={() =>
                action.mutate(async () => {
                  if (tracks.some((track) => track.id === current?.mediaId)) {
                    await (playing ? pause() : resume());
                  } else if (catalog.data) {
                    await playCycle(catalog.data, item.id, playbackDecisions);
                  }
                })
              }
            />
          );
        }}
      />
    </SafeAreaView>
  );
}
