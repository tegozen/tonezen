import { useTheme } from '../theme';
import { Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function MediaCover({
  title,
  music,
  style,
}: {
  title: string;
  music?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, artwork } = useTheme();
  return (
    <LinearGradient
      colors={music ? artwork.music : artwork.book}
      style={[
        {
          aspectRatio: music ? 1 : 0.78,
          borderRadius: 12,
          overflow: 'hidden',
          padding: 14,
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {music ? (
        <View
          style={{
            flexDirection: 'row',
            gap: 4,
            alignItems: 'center',
            justifyContent: 'center',
            height: '70%',
          }}
        >
          {[24, 45, 70, 52, 94, 65, 38, 76, 100, 54, 80, 46, 28].map((height, index) => (
            <View
              key={index}
              style={{
                width: 5,
                height: `${height}%`,
                borderRadius: 4,
                backgroundColor: colors.accent,
                opacity: 0.35 + (index % 3) * 0.2,
              }}
            />
          ))}
        </View>
      ) : (
        <>
          <View
            style={{ width: 24, height: 2, backgroundColor: colors.accent, marginBottom: 12 }}
          />
          <Text
            numberOfLines={5}
            style={{
              color: colors.text,
              fontSize: 18,
              lineHeight: 24,
              fontWeight: '700',
              letterSpacing: 0.6,
            }}
          >
            {title.toUpperCase()}
          </Text>
        </>
      )}
    </LinearGradient>
  );
}
