import { useTheme } from '@/shared/theme';
import { View, Text } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/shared/auth';

import { NavigationGate } from './NavigationGate';
import { StackHeader } from './StackHeader';

import { useUi } from '@/shared/ui';
export function RootNavigator() {
  const ui = useUi();
  const { colors } = useTheme();
  const { ready } = useSession();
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
        <Stack.Screen
          name="now-playing"
          options={{
            headerShown: false,
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen
          name="library-filter"
          options={{
            headerShown: false,
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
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
    </View>
  );
}
