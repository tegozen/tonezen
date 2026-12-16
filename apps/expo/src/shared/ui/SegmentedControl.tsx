import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { motion, opacity, radius, spacing, typography, useTheme } from '../theme';

interface Segment<T extends string | number> {
  label: string;
  value: T;
  disabled?: boolean;
}

interface Props<T extends string | number> {
  options: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

const padding = 3;
const gap = 3;

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  disabled = false,
}: Props<T>) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [position] = useState(() => new Animated.Value(selectedIndex));
  const segmentWidth = options.length
    ? Math.max(0, (width - padding * 2 - gap * (options.length - 1)) / options.length)
    : 0;

  useEffect(() => {
    const animation = Animated.timing(position, {
      toValue: selectedIndex,
      duration: motion.fast,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [position, selectedIndex]);

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        height: 50,
        padding,
        gap,
        borderRadius: radius.control,
        backgroundColor: colors.elevated,
      }}
    >
      {options.length > 0 && width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: padding,
            left: padding,
            width: segmentWidth,
            bottom: padding,
            borderRadius: radius.sm,
            backgroundColor: colors.accent,
            transform: [{ translateX: Animated.multiply(position, segmentWidth + gap) }],
          }}
        />
      ) : null}
      {options.map((option) => {
        const selected = value === option.value;
        const blocked = disabled || option.disabled;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled: !!blocked }}
            disabled={blocked}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: spacing.xs,
              opacity: blocked ? opacity.disabled : pressed ? opacity.pressed : 1,
            })}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={{
                ...typography.body,
                color: selected ? colors.onAccent : colors.text,
                textAlign: 'center',
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
