import { Stack } from 'expo-router';
import { useTheme } from '@/shared/theme';
import { StackHeader } from '@/app/routes/StackHeader';

export default function BooksStackLayout() {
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
      <Stack.Screen name="cycle/[id]" options={{ title: 'Книги цикла' }} />
      <Stack.Screen name="book/[id]" options={{ title: 'Главы' }} />
    </Stack>
  );
}
