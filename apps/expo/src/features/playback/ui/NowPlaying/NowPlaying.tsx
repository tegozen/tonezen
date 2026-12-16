import { useTheme } from '@/shared/theme';
import { ToastHost } from '@/shared/toast';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { useQuery } from '@tanstack/react-query';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { pause, resume, seekBy, seekTo, advance, setSpeed } from '../../model/commands';
import { readPlan } from '../../model/plan';
import { useAction, formatTime } from '@/shared/lib';
import { IconButton, MediaCover, useUi } from '@/shared/ui';

import { useStyles } from './styles';
import { SeekButton } from './SeekButton';
interface Props {
  visible: boolean;
  onClose: () => void;
}
export function NowPlaying({ visible, onClose }: Props) {
  const styles = useStyles();
  const ui = useUi();
  const { colors } = useTheme();
  const item = useActiveMediaItem();
  const playing = useIsPlaying();
  const progress = useProgress();
  const action = useAction();
  const [speed, updateSpeed] = useState(1);
  const [scrollAtTop, setScrollAtTop] = useState(true);
  const [dragY] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (visible) dragY.setValue(0);
  }, [dragY, visible]);
  const pan = useMemo(
    () =>
      PanResponder.create({
        // A downward drag at the top belongs to the sheet, not ScrollView.
        // Upward movement and scrolling further down still belong to ScrollView.
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          scrollAtTop && gesture.dy > 12 && gesture.dy > Math.abs(gesture.dx) * 1.3,
        onPanResponderMove: (_, gesture) => dragY.setValue(Math.max(0, gesture.dy)),
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 90 || (gesture.dy > 24 && gesture.vy > 1.1)) {
            onClose();
          } else {
            Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
        },
      }),
    [dragY, onClose, scrollAtTop],
  );
  const plan = useQuery({
    queryKey: ['player-controls', item?.mediaId],
    queryFn: readPlan,
    enabled: visible,
  });
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ToastHost active={visible} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Свернуть плеер"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Animated.View
          {...pan.panHandlers}
          style={[styles.sheet, { transform: [{ translateY: dragY }] }]}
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
              <IconButton icon="chevron-down" label="Свернуть" onPress={onClose} />
            </View>
            <ScrollView
              contentContainerStyle={{ gap: 24, paddingBottom: 20 }}
              onScroll={(event) => setScrollAtTop(event.nativeEvent.contentOffset.y <= 1)}
              scrollEventThrottle={16}
            >
              <MediaCover
                title={item?.title ?? 'Аудио'}
                music
                style={{ width: '78%', alignSelf: 'center', borderRadius: 24 }}
              />
              <View style={{ alignItems: 'center', gap: 6 }}>
                <Text numberOfLines={2} style={[ui.title, { textAlign: 'center' }]}>
                  {item?.title ?? 'Воспроизведение'}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[ui.text, { color: colors.accent, textAlign: 'center' }]}
                >
                  {item?.artist}
                </Text>
              </View>
              <View>
                <Slider
                  accessibilityLabel="Позиция воспроизведения"
                  minimumValue={0}
                  maximumValue={Math.max(1, progress.duration)}
                  value={progress.position}
                  minimumTrackTintColor={colors.accent}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.accent}
                  onSlidingComplete={(position) => action.mutate(() => seekTo(position))}
                />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={ui.muted}>{formatTime(progress.position)}</Text>
                  <Text style={ui.muted}>
                    −{formatTime(Math.max(0, progress.duration - progress.position))}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <SeekButton seconds={-15} onPress={() => action.mutate(() => seekBy(-15))} />
                <IconButton
                  icon="play-skip-back"
                  label="Предыдущая"
                  disabled={!plan.data || plan.data.index <= 0}
                  onPress={() => action.mutate(() => advance(-1))}
                />
                <IconButton
                  filled
                  size={64}
                  icon={playing ? 'pause' : 'play'}
                  label={playing ? 'Пауза' : 'Продолжить'}
                  onPress={() => action.mutate(playing ? pause : resume)}
                />
                <IconButton
                  icon="play-skip-forward"
                  label="Следующая"
                  disabled={!plan.data || plan.data.index >= plan.data.ids.length - 1}
                  onPress={() => action.mutate(() => advance())}
                />
                <SeekButton seconds={15} onPress={() => action.mutate(() => seekBy(15))} />
              </View>
              <View style={{ gap: 12 }}>
                <Text style={[ui.muted, { textAlign: 'center' }]}>Скорость воспроизведения</Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  {[0.75, 1, 1.25, 1.5, 2].map((value) => (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityState={{ selected: speed === value }}
                      onPress={() =>
                        action.mutate(async () => {
                          await setSpeed(value);
                          updateSpeed(value);
                        })
                      }
                      style={{
                        padding: 12,
                        borderRadius: 20,
                        backgroundColor: speed === value ? colors.accent : colors.canvas,
                      }}
                    >
                      <Text style={[ui.text, speed === value && { color: colors.onAccent }]}>
                        {value}×
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}
