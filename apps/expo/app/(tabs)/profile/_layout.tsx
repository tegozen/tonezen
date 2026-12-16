import { Stack } from 'expo-router';
import { useTheme } from '@/shared/theme';
import { StackHeader } from '@/app/routes/StackHeader';

export default function ProfileStackLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.canvas },
        header: ({ options, back }) => (
          <StackHeader
            title={options.title ?? ''}
            canGoBack={!!back}
            trailing={options.headerRight?.({ tintColor: colors.text, canGoBack: !!back })}
          />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="account" options={{ title: 'Аккаунт' }} />
      <Stack.Screen name="appearance" options={{ title: 'Оформление' }} />
      <Stack.Screen name="storage" options={{ title: 'Хранилище' }} />
      <Stack.Screen name="book-watch" options={{ title: 'Новые книги' }} />
    </Stack>
  );
}
