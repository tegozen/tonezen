import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { useTheme, spacing, radius } from '@/shared/theme';
import { useAction, formatTime, requestRefresh } from '@/shared/lib';
import { useCatalog, useWave } from '@/entities/library/index.runtime';
import { useDownloads, enqueue, priority } from '@/entities/download/index.runtime';
import { playQueue, pause, resume, advance, seekTo } from '@/features/playback/index.runtime';
import { ActionMenu, IconButton, ScreenHeader, useUi } from '@/shared/ui';
import { PlaybackVisualizer } from './PlaybackVisualizer';

export default function MusicScreen() {
  const ui = useUi();
  const { colors, artwork } = useTheme();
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
        <View style={{ flex: 1, minHeight: 250, borderRadius: radius.sheet, overflow: 'hidden' }}>
          <LinearGradient
            colors={artwork.music}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: spacing.lg,
            }}
          >
            <PlaybackVisualizer playing={isCurrentMusic && playing} />
            <Text
              style={{
                color: colors.muted,
                fontSize: 11,
                fontWeight: '600',
                letterSpacing: 2,
                textTransform: 'uppercase',
                marginTop: spacing.lg,
              }}
            >
              {isCurrentMusic ? 'Сейчас играет' : 'Моя волна'}
            </Text>
          </LinearGradient>
        </View>
        <View style={{ gap: spacing.xs, alignItems: 'center', paddingHorizontal: spacing.sm }}>
          <Text numberOfLines={2} style={[ui.title, { textAlign: 'center' }]}>
            {featured?.title ?? (isPending ? 'Загрузка библиотеки…' : 'Музыка не найдена')}
          </Text>
          <Text numberOfLines={1} style={ui.muted}>
            {featured?.artist || 'Tonezen · Моя волна'}
          </Text>
        </View>
        <View style={{ gap: spacing.xs }}>
          <Slider
            accessibilityLabel="Позиция воспроизведения"
            disabled={!isCurrentMusic || !duration}
            minimumValue={0}
            maximumValue={Math.max(1, duration)}
            value={position}
            minimumTrackTintColor={colors.accent}
            maximumTrackTintColor={colors.border}
            thumbTintColor={colors.accent}
            onSlidingComplete={(seconds) => action.mutate(() => seekTo(seconds))}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={ui.muted}>{formatTime(position)}</Text>
            <Text style={ui.muted}>{formatTime(duration)}</Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: spacing.lg,
          }}
        >
          <IconButton
            icon="play-skip-back"
            label="Предыдущий трек"
            size={52}
            disabled={!isCurrentMusic || action.isPending}
            onPress={() => action.mutate(() => advance(-1))}
          />
          <IconButton
            filled
            size={72}
            icon={isCurrentMusic && playing ? 'pause' : 'play'}
            label={isCurrentMusic && playing ? 'Пауза' : 'Воспроизвести'}
            onPress={playWave}
            disabled={action.isPending || !wave.length}
          />
          <IconButton
            icon="play-skip-forward"
            label="Следующий трек"
            size={52}
            disabled={!isCurrentMusic || action.isPending}
            onPress={() => action.mutate(() => advance())}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
