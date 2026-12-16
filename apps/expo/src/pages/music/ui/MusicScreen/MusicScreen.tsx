import { useAction, requestRefresh } from '@/shared/lib';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useActiveMediaItem, useIsPlaying } from '@rntp/player';
import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCatalog, useWave } from '@/entities/library/index.runtime';
import {
  useDownloads,
  enqueue,
  priority,
  controlDownload,
} from '@/entities/download/index.runtime';
import { playQueue, pause, resume } from '@/features/playback/index.runtime';
import {
  Button,
  TrackRow,
  ScreenHeader,
  MediaCover,
  IconButton,
  ProgressLine,
  useUi,
} from '@/shared/ui';
export default function MusicScreen() {
  const ui = useUi();
  const current = useActiveMediaItem();
  const playing = useIsPlaying();
  const { data: catalog, isPending } = useCatalog();
  const { data: downloads } = useDownloads();
  const action = useAction();
  const [expanded, setExpanded] = useState(false);
  const tracks = useMemo(() => {
    const books = new Set(catalog?.albums.map((book) => book.id));
    return (catalog?.tracks ?? []).filter((track) => books.has(track.book_id));
  }, [catalog]);
  const wave = useWave(catalog).data ?? [];
  const downloaded = tracks.filter((track) =>
    downloads?.some((row) => row.id === track.id && row.state === 'done'),
  ).length;
  const isCurrentMusic = tracks.some((track) => track.id === current?.mediaId);
  const playWave = () =>
    action.mutate(() =>
      isCurrentMusic
        ? playing
          ? pause()
          : resume()
        : playQueue(
            wave.map((track) => track.id),
            0,
            0,
            true,
            true,
          ),
    );
  return (
    <SafeAreaView edges={['top']} style={ui.screen}>
      <ScreenHeader title="Музыка" />
      <FlashList
        contentInsetAdjustmentBehavior="never"
        data={expanded ? tracks : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={ui.content}
        refreshing={action.isPending}
        onRefresh={() => action.mutate(requestRefresh)}
        ListHeaderComponent={
          <View style={ui.stack}>
            {tracks.length ? (
              <>
                <View style={{ borderRadius: 20, overflow: 'hidden' }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Включить мою волну"
                    onPress={playWave}
                  >
                    <MediaCover title="Моя волна" music style={{ aspectRatio: 1.15 }} />
                  </Pressable>
                  <View pointerEvents="none" style={{ position: 'absolute', top: 20, left: 20 }}>
                    <Text style={ui.title}>Моя волна</Text>
                    <Text style={ui.muted}>{tracks.length} треков доступно</Text>
                  </View>
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 20,
                      left: 20,
                      right: 20,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <View pointerEvents="none" style={ui.grow}>
                      <Text numberOfLines={1} style={ui.heading}>
                        {isCurrentMusic ? current?.title : wave[0]?.title}
                      </Text>
                      <Text numberOfLines={1} style={ui.muted}>
                        {isCurrentMusic ? current?.artist : wave[0]?.artist}
                      </Text>
                    </View>
                    <IconButton
                      filled
                      size={56}
                      icon={isCurrentMusic && playing ? 'pause' : 'play'}
                      label={isCurrentMusic && playing ? 'Пауза' : 'Воспроизвести'}
                      onPress={playWave}
                      disabled={action.isPending || !wave.length}
                    />
                  </View>
                </View>
                <View style={ui.card}>
                  <Button
                    secondary
                    title={
                      downloaded === tracks.length ? 'Вся музыка скачана' : 'Скачать всю музыку'
                    }
                    disabled={downloaded === tracks.length || action.isPending}
                    onPress={() =>
                      action.mutate(async () => {
                        for (const track of tracks)
                          if (
                            !downloads?.some((row) => row.id === track.id && row.state === 'done')
                          )
                            await enqueue(track, priority.USER);
                      })
                    }
                  />
                  <Text style={ui.muted}>
                    {downloaded} из {tracks.length}
                  </Text>
                  <ProgressLine percent={(downloaded / tracks.length) * 100} />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  onPress={() => setExpanded(!expanded)}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingVertical: 12,
                  }}
                >
                  <Text style={ui.heading}>Все треки</Text>
                  <Text style={ui.muted}>
                    {expanded ? '−' : '+'} {tracks.length}
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text style={ui.muted}>
                {isPending ? 'Загрузка библиотеки…' : 'Музыки пока нет. Обновите библиотеку.'}
              </Text>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <TrackRow
            track={item}
            active={item.id === current?.mediaId}
            download={downloads?.find((row) => row.id === item.id)}
            onPlay={() =>
              action.mutate(() =>
                playQueue(
                  tracks.map((track) => track.id),
                  index,
                  0,
                  true,
                ),
              )
            }
            onDownload={() => action.mutate(() => enqueue(item, priority.USER))}
            onRemove={() => action.mutate(() => controlDownload(item.id, 'remove'))}
          />
        )}
      />
    </SafeAreaView>
  );
}
