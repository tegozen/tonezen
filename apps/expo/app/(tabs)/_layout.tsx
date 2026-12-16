import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Tabs, BottomTabBar } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MiniPlayer } from '@/features/playback';
import { colors } from '@/shared/config';
const icons: Record<string, ComponentProps<typeof Ionicons>['name']> = {
  music: 'musical-notes-outline',
  books: 'library-outline',
  downloads: 'download-outline',
  profile: 'person-outline',
};
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <View style={{ backgroundColor: colors.raised, flexShrink: 0 }}>
          <MiniPlayer />
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: {
          backgroundColor: colors.raised,
          borderTopColor: colors.border,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, marginTop: 4 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={icons[route.name] ?? 'ellipse-outline'}
            size={size}
            color={typeof color === 'string' ? color : colors.secondary}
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
