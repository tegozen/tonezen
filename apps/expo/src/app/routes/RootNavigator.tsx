import { useTheme } from '@/shared/theme';
import { View, Text } from 'react-native';
import { Stack, useSegments } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/shared/auth';

import { NavigationGate } from './NavigationGate';
import { MiniPlayer } from '@/features/playback';

import { useUi } from '@/shared/ui';
export function RootNavigator() {
  const ui = useUi();
  const { colors } = useTheme();
  const { ready } = useSession();
  const segments = useSegments();
  if (!ready)
    return (
      <SafeAreaView style={ui.screen}>
        <Text style={[ui.title, ui.splashTitle]}>Tonezen</Text>
      </SafeAreaView>
    );
  return (
    <View style={ui.screen}>
      <NavigationGate />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.canvas },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="cycle/[id]" options={{ title: 'Книги цикла' }} />
        <Stack.Screen name="book/[id]" options={{ title: 'Главы' }} />
        <Stack.Screen name="appearance" options={{ title: 'Оформление' }} />
        <Stack.Screen name="account" options={{ title: 'Аккаунт' }} />
        <Stack.Screen name="storage" options={{ title: 'Хранилище' }} />
        <Stack.Screen name="book-watch" options={{ title: 'Новые книги' }} />
        <Stack.Screen name="watch/[id]" options={{ title: 'Настройки новых книг' }} />
      </Stack>
      {segments[0] !== '(tabs)' && segments[0] !== 'auth' ? (
        <SafeAreaView edges={['bottom']}>
          <MiniPlayer />
        </SafeAreaView>
      ) : null}
    </View>
  );
}
