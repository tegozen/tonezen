import { useTheme, sizing, spacing, radius, typography, opacity } from '../theme';
import { Pressable, Text } from 'react-native';

export function ChoiceChip({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: sizing.touch,
        paddingHorizontal: spacing.md,
        paddingVertical: 12,
        borderRadius: radius.pill,
        backgroundColor: selected ? colors.accent : colors.surface,
        borderWidth: 1,
        borderColor: selected ? colors.accent : colors.border,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Text style={{ color: selected ? colors.onAccent : colors.muted, ...typography.body }}>
        {title}
      </Text>
    </Pressable>
  );
}
