import { Text, useWindowDimensions, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { spacing, useTheme } from '@/shared/theme';
import { formatTime } from '@/shared/lib';
import { IconButton, PlaybackArtwork, useUi } from '@/shared/ui';
import { SeekButton } from '../NowPlaying/SeekButton';

interface Props {
  title: string;
  artist: string;
  label: string;
  playing: boolean;
  position: number;
  duration: number;
  canSeek: boolean;
  canPlay: boolean;
  canPrevious: boolean;
  canNext: boolean;
  onSeek: (seconds: number) => void;
  onSeekBy: (seconds: number) => void;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

/** Same artwork, metadata, progress and playback controls on Music and Now Playing. */
export function PlayerContent({
  title,
  artist,
  label,
  playing,
  position,
  duration,
  canSeek,
  canPlay,
  canPrevious,
  canNext,
  onSeek,
  onSeekBy,
  onPlayPause,
  onPrevious,
  onNext,
}: Props) {
  const ui = useUi();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  // Stable intrinsic dimensions in both the Music page and the navigator modal.
  const artworkHeight = Math.min(290, width - spacing.md * 2, height * 0.34);
  return (
    <View style={{ gap: spacing.md }}>
      <PlaybackArtwork playing={playing} label={label} style={{ height: artworkHeight }} />
      <View style={{ alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm }}>
        <Text numberOfLines={2} style={[ui.title, { textAlign: 'center' }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={ui.muted}>
          {artist}
        </Text>
      </View>
      <View style={{ gap: spacing.xs }}>
        <Slider
          accessibilityLabel="Позиция воспроизведения"
          disabled={!canSeek || !duration}
          minimumValue={0}
          maximumValue={Math.max(1, duration)}
          value={position}
          minimumTrackTintColor={colors.accent}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.accent}
          onSlidingComplete={onSeek}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={ui.muted}>{formatTime(position)}</Text>
          <Text style={ui.muted}>{formatTime(duration)}</Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: spacing.xs,
        }}
      >
        <SeekButton seconds={-15} disabled={!canSeek} onPress={() => onSeekBy(-15)} />
        <IconButton
          icon="play-skip-back"
          label="Предыдущий трек"
          size={48}
          disabled={!canPrevious}
          onPress={onPrevious}
        />
        <IconButton
          filled
          size={64}
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Пауза' : 'Воспроизвести'}
          disabled={!canPlay}
          onPress={onPlayPause}
        />
        <IconButton
          icon="play-skip-forward"
          label="Следующий трек"
          size={48}
          disabled={!canNext}
          onPress={onNext}
        />
        <SeekButton seconds={15} disabled={!canSeek} onPress={() => onSeekBy(15)} />
      </View>
    </View>
  );
}
