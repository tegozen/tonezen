import { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, PanResponder, Pressable, Text, useWindowDimensions, View } from 'react-native';
import {
  PlaybackState,
  useActiveMediaItem,
  useIsPlaying,
  usePlaybackState,
  useProgress,
} from '@rntp/player';
import { motion } from '@/shared/theme';
import { useAction } from '@/shared/lib';
import { pause, resume, stop } from '../../model/commands';
import { NowPlaying } from '../NowPlaying/NowPlaying';
import { IconButton, MediaCover, ProgressLine } from '@/shared/ui';
import { useStyles } from './styles';

export function MiniPlayer({ swipeX }: { swipeX: Animated.Value }) {
  const styles = useStyles();
  const item = useActiveMediaItem();
  const playing = useIsPlaying();
  const playbackState = usePlaybackState();
  const paused = playbackState === PlaybackState.Ready && !playing;
  const progress = useProgress();
  const { mutate, mutateAsync, isPending } = useAction();
  const [expanded, setExpanded] = useState(false);
  const { width } = useWindowDimensions();
  const [dismissing, setDismissing] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // A new media item must not inherit the previous item's swipe offset.
    swipeX.setValue(0);
  }, [item?.mediaId, swipeX]);

  const reset = useCallback(() => {
    Animated.spring(swipeX, { toValue: 0, useNativeDriver: false }).start();
  }, [swipeX]);

  const dismiss = useCallback(
    (direction: number) => {
      if (dismissing || !paused || !item || isPending) {
        reset();
        return;
      }
      setDismissing(true);
      Animated.timing(swipeX, {
        toValue: direction * width,
        duration: motion.exit,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (!finished) {
          setDismissing(false);
          reset();
          return;
        }
        // Move the entire upper strip, including its background and outline.
        // The layout wrapper is transparent and does not clip the swipe.
        void mutateAsync(stop)
          .then(() => setDismissed(true))
          .catch(reset)
          .finally(() => setDismissing(false));
      });
    },
    [dismissing, paused, item, isPending, mutateAsync, width, swipeX, reset],
  );

  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          !!item &&
          paused &&
          !isPending &&
          !dismissing &&
          Math.abs(gesture.dx) > 14 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.3,
        onPanResponderMove: (_, gesture) => {
          if (!dismissing) swipeX.setValue(gesture.dx);
        },
        onPanResponderRelease: (_, gesture) => {
          if (
            Math.abs(gesture.dx) > 72 ||
            (Math.abs(gesture.dx) > 30 && Math.abs(gesture.vx) > 0.8)
          ) {
            dismiss(gesture.dx < 0 ? -1 : 1);
          } else {
            reset();
          }
        },
        onPanResponderTerminate: reset,
      }),
    [item, paused, isPending, dismissing, swipeX, dismiss, reset],
  );

  if (!item || (dismissed && !playing)) return null;
  return (
    <Animated.View
      {...swipe.panHandlers}
      style={[styles.container, { transform: [{ translateX: playing ? 0 : swipeX }] }]}
    >
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Открыть плеер"
          style={styles.info}
          onPress={() => setExpanded(true)}
        >
          <MediaCover
            title={item.title ?? 'Аудио'}
            music
            style={{ width: 44, height: 44, padding: 8 }}
          />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.title}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={styles.meta}>
              {item.artist ?? 'Сейчас играет'}
            </Text>
          </View>
        </Pressable>
        <IconButton
          filled
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Пауза' : 'Воспроизвести'}
          onPress={() => mutate(playing ? pause : resume)}
        />
      </View>
      <ProgressLine
        percent={progress.duration ? (progress.position / progress.duration) * 100 : 0}
      />
      <NowPlaying visible={expanded} onClose={() => setExpanded(false)} />
    </Animated.View>
  );
}
