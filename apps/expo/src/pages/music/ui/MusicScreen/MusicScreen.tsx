import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { spacing } from '@/shared/theme';
import { useAction, requestRefresh } from '@/shared/lib';
import { useCatalog, useWave } from '@/entities/library/index.runtime';
import { useDownloads, enqueue, priority } from '@/entities/download/index.runtime';
import {
  playQueue,
  pause,
  resume,
  advance,
  seekTo,
  seekBy,
} from '@/features/playback/index.runtime';
import { ActionMenu, ScreenHeader, useUi } from '@/shared/ui';
import { PlayerContent } from '@/features/playback';

export default function MusicScreen() {
  const ui = useUi();
  const current = useActiveMediaItem();
  const playing = useIsPlaying();
  const progress = useProgress();
  const { data: catalog, isPending } = useCatalog();
  const { data: downloads } = useDownloads();
  const action = useAction();

  const tracks = useMemo(() => {
    const albums = new Set(catalog?.albums.map((album) => album.id));
    return (catalog?.tracks ?? []).filter((track) => albums.has(track.book_id));
  }, [catalog]);
  const wave = useWave(catalog).data ?? [];
  const downloaded = tracks.filter((track) =>
    downloads?.some((row) => row.id === track.id && row.state === 'done'),
  ).length;
  const isCurrentMusic = tracks.some((track) => track.id === current?.mediaId);
  const featured = isCurrentMusic ? current : wave[0];
  const duration = isCurrentMusic ? progress.duration : (wave[0]?.duration_ms ?? 0) / 1000;
  const position = isCurrentMusic ? progress.position : 0;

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

  const downloadAll = () =>
    action.mutate(async () => {
      for (const track of tracks) {
        if (!downloads?.some((row) => row.id === track.id && row.state === 'done'))
          await enqueue(track, priority.USER);
      }
    });

  return (
    <SafeAreaView edges={['top']} style={ui.screen}>
      <ScreenHeader
        title="Музыка"
        trailing={
          <ActionMenu
            label="Действия с музыкой"
            actions={[
              {
                title:
                  downloaded === tracks.length && tracks.length
                    ? 'Вся музыка скачана'
                    : 'Скачать все треки',
                icon:
                  downloaded === tracks.length && tracks.length
                    ? 'checkmark-circle-outline'
                    : 'cloud-download-outline',
                disabled: !tracks.length || downloaded === tracks.length || action.isPending,
                onPress: downloadAll,
              },
              {
                title: 'Обновить библиотеку',
                icon: 'refresh-outline',
                onPress: () => action.mutate(requestRefresh),
              },
            ]}
          />
        }
      />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.md,
          paddingBottom: spacing.xxl,
          gap: spacing.md,
        }}
        contentInsetAdjustmentBehavior="never"
      >
        <PlayerContent
          title={featured?.title ?? (isPending ? 'Загрузка библиотеки…' : 'Музыка не найдена')}
          artist={featured?.artist || 'Tonezen · Моя волна'}
          label={isCurrentMusic ? 'Сейчас играет' : 'Моя волна'}
          playing={isCurrentMusic && playing}
          position={position}
          duration={duration}
          canSeek={isCurrentMusic && !action.isPending}
          canPlay={!action.isPending && !!wave.length}
          canPrevious={isCurrentMusic && !action.isPending}
          canNext={isCurrentMusic && !action.isPending}
          onSeek={(seconds) => action.mutate(() => seekTo(seconds))}
          onSeekBy={(seconds) => action.mutate(() => seekBy(seconds))}
          onPrevious={() => action.mutate(() => advance(-1))}
          onNext={() => action.mutate(() => advance())}
          onPlayPause={playWave}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
