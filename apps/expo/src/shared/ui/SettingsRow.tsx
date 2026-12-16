import { useTheme, spacing, opacity } from '../theme';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { useUi } from './styles';
export function SettingsRow({
  title,
  subtitle,
  icon,
  badge,
  onPress,
}: {
  title: string;
  subtitle?: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  badge?: number;
  onPress: () => void;
}) {
  const ui = useUi();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.compact,
        minHeight: 56,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
      <View style={ui.grow}>
        <Text style={ui.text}>{title}</Text>
        {subtitle ? <Text style={ui.muted}>{subtitle}</Text> : null}
      </View>
      {badge ? <Text style={[ui.muted, { color: colors.accent }]}>{badge}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}
