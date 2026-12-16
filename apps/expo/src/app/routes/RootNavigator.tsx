import { useTheme } from '@/shared/theme';
import { View, Text } from 'react-native';
import { Stack, useSegments } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/shared/auth';

import { NavigationGate } from './NavigationGate';
import { StackHeader } from './StackHeader';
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
          header: ({ options, back }) => (
            <StackHeader
              title={options.title ?? ''}
              canGoBack={!!back}
              trailing={options.headerRight?.({ tintColor: colors.text, canGoBack: !!back })}
            />
          ),
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="cycle/[id]" options={{ title: 'Книги цикла' }} />
        <Stack.Screen name="book/[id]" options={{ title: 'Главы' }} />
        <Stack.Screen
          name="library-filter"
          options={{
            headerShown: false,
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen name="appearance" options={{ title: 'Оформление' }} />
        <Stack.Screen name="account" options={{ title: 'Аккаунт' }} />
        <Stack.Screen name="storage" options={{ title: 'Хранилище' }} />
        <Stack.Screen name="book-watch" options={{ title: 'Новые книги' }} />
        <Stack.Screen
          name="watch/[id]"
          options={{
            headerShown: false,
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
      </Stack>
      {segments[0] !== '(tabs)' &&
      segments[0] !== 'auth' &&
      segments[0] !== 'library-filter' &&
      segments[0] !== 'watch' ? (
        <SafeAreaView
          edges={['bottom']}
          pointerEvents="box-none"
          style={{ position: 'absolute', right: 0, bottom: 0, left: 0 }}
        >
          <MiniPlayer />
        </SafeAreaView>
      ) : null}
    </View>
  );
}
