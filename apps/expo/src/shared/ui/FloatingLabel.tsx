import { useTheme, motion, typography } from '../theme';
import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useFieldStyles } from './fieldStyles';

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
  const styles = useFieldStyles();
  const { colors } = useTheme();
  const [progress] = useState(() => new Animated.Value(raised ? 1 : 0));
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: raised ? 1 : 0,
      duration: motion.fast,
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
          color: invalid ? colors.danger : focused ? colors.accent : colors.muted,
          top: progress.interpolate({ inputRange: [0, 1], outputRange: [18, 8] }),
          fontSize: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [typography.input.fontSize, typography.caption.fontSize],
          }),
          lineHeight: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [typography.input.lineHeight, typography.caption.lineHeight],
          }),
        },
      ]}
    >
      {label}
    </Animated.Text>
  );
}
