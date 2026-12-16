import { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import { colors } from '../config/theme';
import { fieldStyles as styles } from './fieldStyles';

export function FloatingLabel({
  label,
  raised,
  focused,
  invalid,
}: {
  label: string;
  raised: boolean;
  focused: boolean;
  invalid: boolean;
}) {
  const [progress] = useState(() => new Animated.Value(raised ? 1 : 0));
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: raised ? 1 : 0,
      duration: 160,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, raised]);
  return (
    <Animated.Text
      accessible={false}
      pointerEvents="none"
      numberOfLines={1}
      style={[
        styles.label,
        {
          color: invalid ? colors.error : focused ? colors.teal : colors.secondary,
          top: progress.interpolate({ inputRange: [0, 1], outputRange: [18, 8] }),
          fontSize: progress.interpolate({ inputRange: [0, 1], outputRange: [16, 12] }),
          lineHeight: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 16] }),
        },
      ]}
    >
      {label}
    </Animated.Text>
  );
}
