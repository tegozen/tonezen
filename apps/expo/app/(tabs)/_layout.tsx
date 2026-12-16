import { useTheme } from '@/shared/theme';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Tabs, BottomTabBar } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MiniPlayer } from '@/features/playback';

const icons: Record<string, ComponentProps<typeof Ionicons>['name']> = {
  music: 'musical-notes-outline',
  books: 'library-outline',
  downloads: 'download-outline',
  profile: 'person-outline',
};
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => (
        <View style={{ backgroundColor: colors.surface, flexShrink: 0 }}>
          {props.state.routes[props.state.index]?.name !== 'music' ? <MiniPlayer /> : null}
          <BottomTabBar {...props} />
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
          borderTopColor: colors.border,
          paddingTop: 4,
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
