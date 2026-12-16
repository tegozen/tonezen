import { useTheme } from '../theme';
import { View } from 'react-native';

export function ProgressLine({ percent = 0 }: { percent?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{ height: 3, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden' }}
    >
      <View
        style={{
          height: 3,
          width: `${Math.min(100, Math.max(0, percent))}%`,
          backgroundColor: colors.accent,
        }}
      />
    </View>
  );
}
