import { useTheme } from '@/shared/theme';
import { Pressable, Text } from 'react-native';

export function SeekButton({ seconds, onPress }: { seconds: number; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={seconds < 0 ? 'Назад на 15 секунд' : 'Вперёд на 15 секунд'}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ color: colors.text, fontSize: 13 }}>{seconds > 0 ? '+' : '−'}15</Text>
    </Pressable>
  );
}
