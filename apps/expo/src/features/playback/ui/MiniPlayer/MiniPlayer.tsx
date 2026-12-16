import { useCallback, useMemo, useState } from 'react';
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

export function MiniPlayer() {
  const styles = useStyles();
  const item = useActiveMediaItem();
  const playing = useIsPlaying();
  const playbackState = usePlaybackState();
  const paused = playbackState === PlaybackState.Ready && !playing;
  const progress = useProgress();
  const { mutate, mutateAsync, isPending } = useAction();
  const [expanded, setExpanded] = useState(false);
  const { width } = useWindowDimensions();
  const [translateX] = useState(() => new Animated.Value(0));
  const [dismissing, setDismissing] = useState(false);
  const [collapsing, setCollapsing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [measuredHeight, setMeasuredHeight] = useState(0);
  const [collapseHeight] = useState(() => new Animated.Value(0));

  const reset = useCallback(() => {
    Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
  }, [translateX]);

  const dismiss = useCallback(
    (direction: number) => {
      if (dismissing || !paused || !item || isPending) {
        reset();
        return;
      }
      setDismissing(true);
      Animated.timing(translateX, {
        toValue: direction * width,
        duration: motion.exit,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          setDismissing(false);
          reset();
          return;
        }
        // Translation alone leaves an empty section inside the tab island.
        // Collapse the mini-player's layout height, then clear the queue.
        collapseHeight.setValue(measuredHeight || 80);
        setCollapsing(true);
        Animated.timing(collapseHeight, {
          toValue: 0,
          duration: motion.exit,
          useNativeDriver: false,
        }).start(({ finished: collapsed }) => {
          if (!collapsed) {
            setCollapsing(false);
            setDismissing(false);
            reset();
            return;
          }
          void mutateAsync(stop)
            .then(() => setDismissed(true))
            .catch(() => {
              setCollapsing(false);
              reset();
            })
            .finally(() => setDismissing(false));
        });
      });
    },
    [
      dismissing,
      paused,
      item,
      isPending,
      mutateAsync,
      width,
      translateX,
      reset,
      collapseHeight,
      measuredHeight,
    ],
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
          if (!dismissing) translateX.setValue(gesture.dx);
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
    [item, paused, isPending, dismissing, translateX, dismiss, reset],
  );

  if (!item || (dismissed && !playing)) return null;
  return (
    <Animated.View
      {...swipe.panHandlers}
      onLayout={(event) => {
        if (playing && (collapsing || dismissed)) {
          // A fresh playback session reopens the mini-player, including the
          // case where the next session uses the same media ID.
          setDismissed(false);
          setCollapsing(false);
          translateX.setValue(0);
        } else if (!collapsing) {
          setMeasuredHeight(event.nativeEvent.layout.height);
        }
      }}
      style={[
        styles.container,
        collapsing && !playing ? { height: collapseHeight, overflow: 'hidden' } : undefined,
        { transform: [{ translateX: playing ? 0 : translateX }] },
      ]}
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
