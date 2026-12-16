import { useTheme } from '@/shared/theme';
import { Pressable, Text } from 'react-native';

export function SeekButton({
  seconds,
  onPress,
  disabled = false,
}: {
  seconds: number;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={seconds < 0 ? 'Назад на 15 секунд' : 'Вперёд на 15 секунд'}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: disabled ? 0.45 : pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ color: colors.text, fontSize: 13 }}>{seconds > 0 ? '+' : '−'}15</Text>
    </Pressable>
  );
}
