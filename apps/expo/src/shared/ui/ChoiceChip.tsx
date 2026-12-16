import { Pressable, Text } from 'react-native';
import { colors } from '../config/theme';
export function ChoiceChip({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 22,
        backgroundColor: selected ? colors.teal : colors.raised,
        borderWidth: 1,
        borderColor: selected ? colors.teal : colors.border,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Text style={{ color: selected ? colors.background : colors.secondary, fontSize: 14 }}>
        {title}
      </Text>
    </Pressable>
  );
}
