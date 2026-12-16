import { useTheme } from '../theme';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { Animated, Keyboard, Platform, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getActiveToastHost, getToastEntries, registerToastHost, subscribeToasts } from './manager';
import type { ToastEntry } from './manager';
import { useToastGesture } from './useToastGesture';
import { styles, icons } from './styles';
function ToastCard({
  entry,
  depth,
  onHeight,
}: {
  entry: ToastEntry;
  depth: number;
  onHeight: (height: number) => void;
}) {
  const { feedback: tones } = useTheme();
  const { opacity, position, move, responder, dismiss } = useToastGesture(entry, depth);
  const tone = entry.tone ?? 'info';
  return (
    <Animated.View
      {...responder.panHandlers}
      pointerEvents={depth ? 'none' : 'auto'}
      accessibilityElementsHidden={depth > 0}
      importantForAccessibility={depth ? 'no-hide-descendants' : 'auto'}
      onLayout={(event) => {
        if (!depth) onHeight(event.nativeEvent.layout.height);
      }}
      style={[
        styles.card,
        {
          backgroundColor: tones[tone].background,
          borderColor: tones[tone].border,
          zIndex: 10 - depth,
          opacity,
          transform: [
            { translateY: Animated.add(move.y, Animated.multiply(position, -7)) },
            { translateX: move.x },
            {
              scale: position.interpolate({
                inputRange: [0, 1, 2, 3],
                outputRange: [1, 0.96, 0.92, 0.88],
                extrapolate: 'clamp',
              }),
            },
          ],
        },
      ]}
    >
      <Ionicons name={icons[tone]} size={24} color={tones[tone].color} />
      <Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.text, { color: tones[tone].color }]}
      >
        {entry.message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Закрыть уведомление"
        hitSlop={12}
        onPress={dismiss}
      >
        <Ionicons name="close" size={20} color={tones[tone].color} />
      </Pressable>
    </Animated.View>
  );
}
export function ToastHost({
  active = true,
  bottomOffset = 0,
}: {
  active?: boolean;
  bottomOffset?: number;
}) {
  const id = useId();
  const entries = useSyncExternalStore(subscribeToasts, getToastEntries, getToastEntries);
  const host = useSyncExternalStore(subscribeToasts, getActiveToastHost, getActiveToastHost);
  const insets = useSafeAreaInsets();
  const [keyboard, setKeyboard] = useState(0);
  const [height, setHeight] = useState(80);
  useEffect(() => (active ? registerToastHost(id) : undefined), [active, id]);
  useEffect(() => {
    if (!active) return;
    const shown = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (event) => setKeyboard(event.endCoordinates.height),
    );
    const hidden = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboard(0),
    );
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, [active]);
  if (!active || host !== id || !entries.length) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.host,
        { height: height + 24, bottom: Math.max(insets.bottom + bottomOffset, keyboard) + 16 },
      ]}
    >
      {entries.slice(0, 3).map((entry, depth) => (
        <ToastCard key={entry.id} entry={entry} depth={depth} onHeight={setHeight} />
      ))}
    </View>
  );
}
