import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors } from '../config/theme';
export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  filled,
  size = 44,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  filled?: boolean;
  size?: number;
}) {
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
        opacity: disabled ? 0.35 : pressed ? 0.65 : 1,
        backgroundColor: filled ? colors.teal : 'transparent',
      })}
    >
      <Ionicons
        name={icon}
        size={size > 50 ? 30 : 22}
        color={filled ? colors.background : colors.primary}
      />
    </Pressable>
  );
}
