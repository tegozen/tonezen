import { useTheme } from '@/shared/theme';
import { Animated, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { pause, resume, seekBy, seekTo, advance } from '../../model/commands';
import { readPlan } from '../../model/plan';
import { useAction } from '@/shared/lib';
import { IconButton, useSheetMotion, useUi } from '@/shared/ui';

import { useStyles } from './styles';
import { PlayerContent } from '../PlayerContent/PlayerContent';
interface Props {
  onClose: () => void;
}
export function NowPlaying({ onClose }: Props) {
  const styles = useStyles();
  const ui = useUi();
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
        style={[styles.sheet, { transform: [{ translateY: offset }] }]}
      >
        <SafeAreaView edges={['bottom']} style={{ flex: 1, gap: 12 }}>
          <View style={{ alignItems: 'center' }}>
            <View
              style={{ height: 4, width: 36, borderRadius: 2, backgroundColor: colors.border }}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={ui.heading}>Сейчас играет</Text>
            <IconButton icon="chevron-down" label="Свернуть" onPress={() => dismiss()} />
          </View>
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
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}
