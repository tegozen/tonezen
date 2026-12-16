import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../theme';

// A decorative playback-state animation, not an audio waveform.
// It never reads samples, microphone input, or audio output.
const heights = [
  0.27, 0.44, 0.66, 0.38, 0.81, 0.53, 0.9, 0.42, 0.7, 1, 0.59, 0.78, 0.37, 0.87, 0.55, 0.72, 0.34,
  0.61, 0.43, 0.26, 0.48,
];

export function PlaybackVisualizer({
  playing,
  compact = false,
}: {
  playing: boolean;
  compact?: boolean;
}) {
  const { colors } = useTheme();
  const [phase] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!playing) {
      phase.stopAnimation();
      phase.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(phase, { toValue: 1, duration: 1800, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [phase, playing]);

  return (
    <View
      accessibilityLabel={playing ? 'Воспроизведение активно' : 'Воспроизведение приостановлено'}
      style={{
        height: compact ? 90 : 118,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? 3 : 4,
      }}
    >
      {heights.map((height, index) => {
        const scaleY = phase.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [0, 0.25, 0.5, 0.75, 1].map(
            (step) => 0.55 + 0.45 * Math.sin((step * 2 + index * 0.19) * Math.PI) ** 2,
          ),
        });
        return (
          <Animated.View
            key={index}
            style={{
              flex: 1,
              maxWidth: 7,
              height: (compact ? 76 : 100) * height,
              borderRadius: 4,
              backgroundColor: colors.accent,
              opacity: index % 3 === 0 ? 0.62 : 0.9,
              transform: [{ scaleY }],
            }}
          />
        );
      })}
    </View>
  );
}
