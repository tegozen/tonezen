import { Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { radius, spacing, useTheme } from '../theme';
import { PlaybackVisualizer } from './PlaybackVisualizer';

interface Props {
  playing: boolean;
  label: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Shared gradient music artwork for the Music tab and expanded player. */
export function PlaybackArtwork({ playing, label, compact = false, style }: Props) {
  const { colors, artwork } = useTheme();
  return (
    <View style={[{ borderRadius: radius.sheet, overflow: 'hidden' }, style]}>
      <LinearGradient
        colors={artwork.music}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: spacing.lg,
        }}
      >
        <PlaybackVisualizer playing={playing} compact={compact} />
        <Text
          style={{
            color: colors.muted,
            fontSize: 11,
            fontWeight: '600',
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginTop: compact ? spacing.sm : spacing.lg,
          }}
        >
          {label}
        </Text>
      </LinearGradient>
    </View>
  );
}
