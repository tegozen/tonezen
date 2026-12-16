import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../theme';
import { useSheetMotion } from './useSheetMotion';

interface Props {
  children: ReactNode | ((dismiss: (onExited?: () => void) => void) => ReactNode);
  footer?: ReactNode | ((dismiss: (onExited?: () => void) => void) => ReactNode);
  variant?: 'sheet' | 'actions';
  scrollable?: boolean;
  keyboardAware?: boolean;
  onClose: () => void;
}

export function FloatingSheet({
  children,
  footer,
  variant = 'sheet',
  scrollable = false,
  keyboardAware = false,
  onClose,
}: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    if (!keyboardAware) return;
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (event) => setKeyboardHeight(event.endCoordinates.height),
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardAware]);
  const { offset, backdropOpacity, panHandlers, dismiss } = useSheetMotion({ onClose });

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.scrim, opacity: backdropOpacity },
        ]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Закрыть панель"
        onPress={() => dismiss()}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        style={{
          position: 'absolute',
          left: spacing.sm,
          right: spacing.sm,
          bottom: keyboardHeight ? keyboardHeight + spacing.sm : insets.bottom + spacing.sm,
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
            {...panHandlers}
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
        {scrollable ? (
          <ScrollView
            style={{
              maxHeight: Math.max(
                140,
                screenHeight - keyboardHeight - insets.top - (footer ? 160 : 90),
              ),
            }}
            contentContainerStyle={{ flexGrow: 0 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            {typeof children === 'function' ? children(dismiss) : children}
          </ScrollView>
        ) : typeof children === 'function' ? (
          children(dismiss)
        ) : (
          children
        )}
        {footer ? (
          <View
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.border,
              padding: spacing.md,
            }}
          >
            {typeof footer === 'function' ? footer(dismiss) : footer}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}
