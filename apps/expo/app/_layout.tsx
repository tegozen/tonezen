import { ThemeProvider } from '@/shared/theme';
import { ToastHost } from '@/shared/toast';
import { View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '../src/app/startup/SessionProvider';
import { queryClient } from '@/shared/lib';
import { RootNavigator } from '../src/app/routes/RootNavigator';
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <View style={{ flex: 1 }}>
              <RootNavigator />
              <ToastHost bottomOffset={84} />
            </View>
          </SessionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
