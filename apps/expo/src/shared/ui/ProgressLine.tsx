import { View } from 'react-native';
import { colors } from '../config/theme';
export function ProgressLine({ percent = 0 }: { percent?: number }) {
  return (
    <View
      style={{ height: 3, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden' }}
    >
      <View
        style={{
          height: 3,
          width: `${Math.min(100, Math.max(0, percent))}%`,
          backgroundColor: colors.teal,
        }}
      />
    </View>
  );
}
