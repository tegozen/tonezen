import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, radius, spacing, useTheme } from '../theme';

interface Props {
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'sheet' | 'actions';
  onClose: () => void;
}

export function FloatingSheet({ children, footer, variant = 'sheet', onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [offset] = useState(() => new Animated.Value(48));

  useEffect(() => {
    const animation = Animated.timing(offset, {
      toValue: 0,
      duration: motion.enter,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [offset]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 5,
        onPanResponderMove: (_, gesture) => offset.setValue(Math.max(0, gesture.dy)),
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 75 || gesture.vy > 1.2) {
            onClose();
          } else {
            Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start();
        },
      }),
    [offset, onClose],
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Закрыть панель"
        onPress={onClose}
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
      />
      <Animated.View
        style={{
          position: 'absolute',
          left: spacing.md,
          right: spacing.md,
          bottom: insets.bottom + spacing.sm,
          backgroundColor: variant === 'actions' ? 'transparent' : colors.surface,
          borderRadius: radius.sheet,
          overflow: variant === 'actions' ? 'visible' : 'hidden',
          transform: [{ translateY: offset }],
          shadowColor: colors.text,
          shadowOpacity: variant === 'actions' ? 0 : 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: variant === 'actions' ? 0 : 12,
        }}
      >
        {variant === 'sheet' ? (
          <View
            {...pan.panHandlers}
            accessibilityLabel="Потяните вниз, чтобы закрыть панель"
            style={{ alignItems: 'center', paddingTop: spacing.sm, paddingBottom: spacing.xs }}
          >
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.border,
              }}
            />
          </View>
        ) : null}
        {children}
        {footer ? (
          <View
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.border,
              padding: spacing.md,
            }}
          >
            {footer}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}
