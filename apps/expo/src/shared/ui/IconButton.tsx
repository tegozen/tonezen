import { useTheme, sizing, opacity } from '../theme';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  filled,
  size = sizing.touch,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  filled?: boolean;
  size?: number;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1,
        backgroundColor: filled ? colors.accent : colors.transparent,
      })}
    >
      <Ionicons
        name={icon}
        size={size > 50 ? 30 : 22}
        color={filled ? colors.onAccent : colors.text}
      />
    </Pressable>
  );
}
