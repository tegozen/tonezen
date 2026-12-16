import { radius, spacing, useTheme } from '@/shared/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, type ComponentProps } from 'react';
import { Animated, View } from 'react-native';
import { Tabs, BottomTabBar } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MiniPlayer } from '@/features/playback';
import { useActiveMediaItem } from '@rntp/player';

const icons: Record<string, ComponentProps<typeof Ionicons>['name']> = {
  music: 'musical-notes-outline',
  books: 'library-outline',
  downloads: 'download-outline',
  profile: 'person-outline',
};
export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const activeMedia = useActiveMediaItem();
  // Shared offset lets the lower band reveal its corners as the upper band slides away.
  const [playerSwipeX] = useState(() => new Animated.Value(0));
  const cornerReveal = radius.sheet * 5;
  const leftCorner = playerSwipeX.interpolate({
    inputRange: [0, cornerReveal],
    outputRange: [0, radius.sheet],
    extrapolate: 'clamp',
  });
  const rightCorner = playerSwipeX.interpolate({
    inputRange: [-cornerReveal, 0],
    outputRange: [radius.sheet, 0],
    extrapolate: 'clamp',
  });
  return (
    <Tabs
      tabBar={(props) => (
        <View
          style={{
            backgroundColor: colors.canvas,
            paddingHorizontal: spacing.sm,
            paddingTop: spacing.sm,
            paddingBottom: Math.max(insets.bottom, spacing.sm),
          }}
        >
          <View>
            <MiniPlayer swipeX={playerSwipeX} />
            <Animated.View
              style={{
                borderWidth: 1,
                borderTopWidth: activeMedia ? 0 : 1,
                borderColor: colors.border,
                borderBottomLeftRadius: radius.sheet,
                borderBottomRightRadius: radius.sheet,
                borderTopLeftRadius: activeMedia ? leftCorner : radius.sheet,
                borderTopRightRadius: activeMedia ? rightCorner : radius.sheet,
                overflow: 'hidden',
              }}
            >
              <BottomTabBar {...props} insets={{ ...props.insets, bottom: 0 }} />
            </Animated.View>
          </View>
        </View>
      )}
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: 'shift',
        transitionSpec: {
          animation: 'timing',
          config: { duration: 220 },
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, marginTop: 0 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={icons[route.name] ?? 'ellipse-outline'}
            size={size}
            color={typeof color === 'string' ? color : colors.muted}
          />
        ),
      })}
    >
      <Tabs.Screen name="music" options={{ title: 'Музыка' }} />
      <Tabs.Screen name="books" options={{ title: 'Книги' }} />
      <Tabs.Screen name="downloads" options={{ title: 'Загрузки' }} />
      <Tabs.Screen name="profile" options={{ title: 'Профиль' }} />
    </Tabs>
  );
}
