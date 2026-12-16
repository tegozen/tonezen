import { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, PanResponder, useWindowDimensions } from 'react-native';

import { motion } from '../theme';

interface Options {
  onClose: () => void;
  capture?: boolean;
  dismissDistance?: number;
  presentation?: 'slide' | 'pop';
}

export function useSheetMotion({
  onClose,
  capture = false,
  dismissDistance = 76,
  presentation = 'slide',
}: Options) {
  const { height } = useWindowDimensions();
  const exitOffset = presentation === 'pop' ? 0 : height;
  const [offset] = useState(() => new Animated.Value(exitOffset));
  const [scale] = useState(() => new Animated.Value(presentation === 'pop' ? 0.94 : 1));
  const [fade] = useState(() => new Animated.Value(0));
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(offset, {
        toValue: 0,
        duration: presentation === 'pop' ? 0 : 330,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 290,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: motion.enter,
        useNativeDriver: true,
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [fade, offset, presentation, scale]);

  const restore = useCallback(() => {
    Animated.spring(offset, {
      toValue: 0,
      stiffness: motion.spring.stiffness,
      damping: motion.spring.damping,
      mass: motion.spring.mass,
      useNativeDriver: true,
    }).start();
  }, [offset]);

  const dismiss = useCallback(
    (onExited?: () => void) => {
      if (closing) return;
      setClosing(true);
      Animated.parallel([
        Animated.timing(offset, {
          toValue: exitOffset,
          duration: 260,
          easing: Easing.bezier(0.55, 0, 0.8, 0.4),
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 0,
          duration: motion.exit,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: presentation === 'pop' ? 0.94 : 1,
          duration: motion.exit,
          easing: Easing.bezier(0.55, 0, 0.8, 0.4),
          useNativeDriver: true,
        }),
      ]).start(() => (onExited ?? onClose)());
    },
    [closing, exitOffset, fade, offset, onClose, presentation, scale],
  );

  const pan = useMemo(() => {
    const shouldStart = (_: unknown, gesture: { dy: number; dx: number }) =>
      !closing && gesture.dy > 8 && gesture.dy > Math.abs(gesture.dx) * 1.3;
    return PanResponder.create({
      onMoveShouldSetPanResponder: capture ? undefined : shouldStart,
      onMoveShouldSetPanResponderCapture: capture ? shouldStart : undefined,
      onPanResponderMove: (_, gesture) => {
        if (!closing) offset.setValue(Math.max(0, gesture.dy));
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > dismissDistance || (gesture.dy > 24 && gesture.vy > 1.1)) dismiss();
        else restore();
      },
      onPanResponderTerminate: restore,
    });
  }, [capture, closing, dismiss, dismissDistance, offset, restore]);

  const backdropOpacity = Animated.multiply(
    fade,
    offset.interpolate({
      inputRange: [0, height * 0.65],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
  );

  return { offset, scale, backdropOpacity, panHandlers: pan.panHandlers, dismiss };
}
