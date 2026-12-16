import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors } from '../config/theme';
import { ui } from './styles';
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
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        minHeight: 64,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={ui.grow}>
        <Text style={ui.text}>{title}</Text>
        {subtitle ? <Text style={ui.muted}>{subtitle}</Text> : null}
      </View>
      {badge ? <Text style={[ui.muted, { color: colors.teal }]}>{badge}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.secondary} />
    </Pressable>
  );
}
