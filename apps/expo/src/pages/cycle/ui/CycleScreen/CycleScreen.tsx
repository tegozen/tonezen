import { BookListRow } from '../BookListRow/BookListRow';
import { formatTime, useAction } from '@/shared/lib';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Text } from 'react-native';
import { useCatalog, useProgress, bookTracks } from '@/entities/library/index.runtime';
import {
  useDownloads,
  enqueue,
  priority,
  controlDownload,
} from '@/entities/download/index.runtime';
import { markBook, confirm } from '@/features/playback/index.runtime';
import { listenedPercent } from '@/entities/library';
import { Page, ActionMenu, useUi } from '@/shared/ui';
export default function CycleScreen() {
  const ui = useUi();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: catalog } = useCatalog();
  const { data: heads } = useProgress();
  const { data: downloads } = useDownloads();
  const action = useAction();
  const cycle = catalog?.cycles.find((row) => row.id === id);
  const tracks =
    catalog && cycle ? cycle.books.flatMap((book) => bookTracks(catalog, book.id)) : [];
  const downloaded = new Set(downloads?.filter((row) => row.state === 'done').map((row) => row.id));
  const allListened =
    !!cycle?.books.length &&
    cycle.books.every(
      (book) =>
        listenedPercent(
          catalog ? bookTracks(catalog, book.id) : [],
          heads?.find((row) => row.bookId === book.id),
        ) >= 100,
    );
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Книги цикла',
          headerRight: () => (
            <ActionMenu
              actions={[
                ...(tracks.some((track) => !downloaded.has(track.id))
                  ? [
                      {
                        title: 'Скачать цикл',
                        onPress: () =>
                          action.mutate(async () => {
                            for (const track of tracks)
                              if (!downloaded.has(track.id)) await enqueue(track, priority.USER);
                          }),
                      },
                    ]
                  : []),
                {
                  title: allListened ? 'Отметить непрослушанным' : 'Отметить прослушанным',
                  onPress: () =>
                    action.mutate(async () => {
                      if (
                        catalog &&
                        cycle &&
                        (await confirm(
                          allListened ? 'Сбросить прогресс?' : 'Отметить цикл?',
                          'Изменить отметку для всех книг цикла?',
                        ))
                      )
                        for (const book of cycle.books)
                          await markBook(catalog, book.id, !allListened);
                    }),
                },
                {
                  title: 'Следить за новыми книгами',
                  onPress: () => router.push({ pathname: '/watch/[id]', params: { id } }),
                },
                ...(tracks.some((track) => downloaded.has(track.id))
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
      <Page>
        {cycle && catalog ? (
          cycle.books.map((book) => {
            const bookChapters = bookTracks(catalog, book.id);
            const head = heads?.find((row) => row.bookId === book.id);
            const percent = listenedPercent(bookChapters, head);
            const chapter = bookChapters.find((track) => track.id === head?.trackId);
            return (
              <BookListRow
                key={book.id}
                title={book.title}
                downloaded={
                  bookChapters.length > 0 && bookChapters.every((track) => downloaded.has(track.id))
                }
                percent={percent}
                meta={
                  head && percent < 100
                    ? `${chapter?.title ?? 'Глава'} · ${formatTime(head.positionMs / 1000)}`
                    : formatTime(
                        bookChapters.reduce((sum, track) => sum + (track.duration_ms ?? 0), 0) /
                          1000,
                      )
                }
                onPress={() =>
                  router.push({ pathname: '/(tabs)/books/book/[id]', params: { id: book.id } })
                }
              />
            );
          })
        ) : (
          <Text style={ui.muted}>Цикл не найден в локальном каталоге.</Text>
        )}
      </Page>
    </>
  );
}
