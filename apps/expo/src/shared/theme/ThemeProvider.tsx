import { useEffect, useMemo, useRef, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider as NavigationThemeProvider, DefaultTheme, DarkTheme } from 'expo-router';
import { ThemeContext } from './context';
import { defaultPreferences, parsePreferences, resolveTheme } from './themes';
import type { ThemePreferences } from './types';
import { showToast } from '../toast/manager';
const storageKey = 'tonezen.appearance.v1';
export function ThemeProvider({ children }: PropsWithChildren) {
  const systemMode = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preferences, updatePreferences] = useState(defaultPreferences);
  const [ready, setReady] = useState(false);
  const pendingWrite = useRef(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    void import('expo-sqlite/kv-store')
      .then(async ({ default: storage }) => {
        const saved = await storage.getItem(storageKey);
        if (mounted) updatePreferences(parsePreferences(saved));
      })
      .catch(() => {
        if (mounted)
          showToast({ message: 'Не удалось прочитать настройки оформления', tone: 'error' });
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  const theme = resolveTheme(preferences, systemMode);
  const context = useMemo(
    () => ({
      theme,
      preferences,
      setPreferences: (next: ThemePreferences) => {
        const normalized = parsePreferences(JSON.stringify(next));
        updatePreferences(normalized);
        const write = pendingWrite.current
          .catch(() => undefined)
          .then(async () => {
            const { default: storage } = await import('expo-sqlite/kv-store');
            await storage.setItem(storageKey, JSON.stringify(normalized));
          })
          .catch(() => {
            throw new Error('Не удалось сохранить настройки оформления');
          });
        pendingWrite.current = write;
        return write;
      },
    }),
    [theme, preferences],
  );
  const navigation = useMemo(
    () => ({
      ...(theme.mode === 'dark' ? DarkTheme : DefaultTheme),
      colors: {
        primary: theme.colors.accent,
        background: theme.colors.canvas,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.danger,
      },
    }),
    [theme],
  );
  if (!ready) return <View style={{ flex: 1, backgroundColor: theme.colors.canvas }} />;
  return (
    <ThemeContext.Provider value={context}>
      <NavigationThemeProvider value={navigation}>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}
