import { useEffect } from 'react';
import { spacing, useTheme } from '@/shared/theme';
import { Animated, BackHandler, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { pause, resume, seekBy, seekTo, advance } from '../../model/commands';
import { readPlan } from '../../model/plan';
import { useAction } from '@/shared/lib';
import { useSheetMotion } from '@/shared/ui';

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
  const { offset, opacity, backdropOpacity, panHandlers, dismiss } = useSheetMotion({
    onClose,
    capture: true,
    dismissDistance: 90,
    presentation: 'fade',
  });
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => subscription.remove();
  }, [dismiss]);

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
        style={[
          styles.sheet,
          { top: insets.top + spacing.lg, opacity, transform: [{ translateY: offset }] },
        ]}
      >
        <View pointerEvents="none" style={styles.grabber}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
        </View>
        <View
          style={{
            paddingHorizontal: spacing.sm,
            paddingTop: spacing.xxl,
            paddingBottom: spacing.lg,
          }}
        >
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
