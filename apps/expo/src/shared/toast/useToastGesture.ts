import { motion } from '../theme';
import { useEffect, useState } from 'react';
import { Animated, PanResponder, useWindowDimensions } from 'react-native';
import { getToastEntries, dismissToasts, dismissToast } from './manager';
import type { ToastEntry } from './manager';
export function useToastGesture(entry: ToastEntry, depth: number) {
  const active = depth === 0;
  const [position] = useState(() => new Animated.Value(Math.min(depth, 3)));
  const [opacity] = useState(() => new Animated.Value(0));
  const [move] = useState(() => new Animated.ValueXY());
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState(false);
  const { width } = useWindowDimensions();
  const finish = (direction: number, all = false) => {
    if (exiting) return;
    setExiting(true);
    const clearedIds = all ? getToastEntries().map((toast) => toast.id) : [];
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: motion.exit, useNativeDriver: true }),
      Animated.timing(move, {
        toValue: { x: all ? 0 : direction * width, y: all ? 150 : 0 },
        duration: motion.exit,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        if (all) dismissToasts(clearedIds);
        else dismissToast(entry.id);
      }
    });
  };
  const reset = () => {
    Animated.spring(move, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
    setDragging(false);
  };
  const responder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) =>
      active && !exiting && (Math.abs(gesture.dx) > 6 || gesture.dy > 6),
    onPanResponderGrant: () => setDragging(true),
    onPanResponderMove: (_, gesture) => {
      if (!exiting) move.setValue({ x: gesture.dx, y: Math.max(0, gesture.dy) });
    },
    onPanResponderRelease: (_, gesture) => {
      if (
        Math.abs(gesture.dx) >= Math.abs(gesture.dy) &&
        (Math.abs(gesture.dx) > 64 || Math.abs(gesture.vx) > 0.7)
      )
        finish(gesture.dx < 0 ? -1 : 1);
      else if (gesture.dy > 48 || (gesture.dy > 12 && gesture.vy > 0.7)) finish(0, true);
      else reset();
    },
    onPanResponderTerminate: reset,
  });
  useEffect(() => {
    const animation = Animated.spring(position, {
      toValue: Math.min(depth, 3),
      stiffness: 240,
      damping: 28,
      mass: 1,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [depth, position]);
  useEffect(() => {
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: motion.enter,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
      move.stopAnimation();
    };
  }, [opacity, move]);
  useEffect(() => {
    if (!active || dragging || exiting) return;
    const timer = setTimeout(() => {
      if (exiting) return;
      setExiting(true);
      Animated.timing(opacity, { toValue: 0, duration: motion.exit, useNativeDriver: true }).start(
        ({ finished }) => {
          if (finished) dismissToast(entry.id);
        },
      );
    }, entry.duration ?? motion.toast);
    return () => clearTimeout(timer);
  }, [active, dragging, entry.duration, entry.id, opacity, exiting]);
  return { opacity, position, move, responder, dismiss: () => finish(1) };
}
