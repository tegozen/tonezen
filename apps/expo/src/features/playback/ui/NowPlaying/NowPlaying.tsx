import { spacing, useTheme } from '@/shared/theme';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { pause, resume, seekBy, seekTo, advance } from '../../model/commands';
import { readPlan } from '../../model/plan';
import { useAction } from '@/shared/lib';
import { IconButton, ScreenHeader, useSheetMotion } from '@/shared/ui';

import { useStyles } from './styles';
import { PlayerContent } from '../PlayerContent/PlayerContent';
interface Props {
  onClose: () => void;
}
export function NowPlaying({ onClose }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const item = useActiveMediaItem();
  const playing = useIsPlaying();
  const progress = useProgress();
  const action = useAction();
  const { offset, backdropOpacity, panHandlers, dismiss } = useSheetMotion({
    onClose,
    capture: true,
    dismissDistance: 90,
  });
  const plan = useQuery({
    queryKey: ['player-controls', item?.mediaId],
    queryFn: readPlan,
  });
  return (
    <View style={styles.backdrop}>
      <Animated.View
        pointerEvents="none"
        style={[styles.scrim, { backgroundColor: colors.scrim, opacity: backdropOpacity }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Свернуть плеер"
        onPress={() => dismiss()}
        style={{ flex: 1 }}
      />
      <Animated.View
        {...panHandlers}
        style={[styles.sheet, { top: insets.top, transform: [{ translateY: offset }] }]}
      >
        <View pointerEvents="none" style={styles.grabber}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
        </View>
        <ScreenHeader
          title="Сейчас играет"
          trailing={<IconButton icon="chevron-down" label="Свернуть" onPress={() => dismiss()} />}
        />
        <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.md }}>
          <PlayerContent
            title={item?.title ?? 'Воспроизведение'}
            artist={item?.artist ?? ''}
            label="Сейчас играет"
            playing={playing}
            position={progress.position}
            duration={progress.duration}
            canSeek={!!item && !action.isPending}
            canPlay={!!item && !action.isPending}
            canPrevious={!!plan.data && plan.data.index > 0 && !action.isPending}
            canNext={!!plan.data && plan.data.index < plan.data.ids.length - 1 && !action.isPending}
            onSeek={(seconds) => action.mutate(() => seekTo(seconds))}
            onSeekBy={(seconds) => action.mutate(() => seekBy(seconds))}
            onPlayPause={() => action.mutate(playing ? pause : resume)}
            onPrevious={() => action.mutate(() => advance(-1))}
            onNext={() => action.mutate(() => advance())}
          />
        </View>
      </Animated.View>
    </View>
  );
}
