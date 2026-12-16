import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '../src/app/SessionProvider';
import { queryClient } from '../src/app/queryClient';
import { RootNavigator } from '../src/app/RootNavigator';
export default function RootLayout() {
  return <SafeAreaProvider><QueryClientProvider client={queryClient}><SessionProvider><RootNavigator /></SessionProvider></QueryClientProvider></SafeAreaProvider>;
}
