import { createContext, useContext, useMemo } from 'react';
import type { ThemeDefinition, ThemePreferences } from './types';
export interface ThemeContextValue {
  theme: ThemeDefinition;
  preferences: ThemePreferences;
  setPreferences: (value: ThemePreferences) => Promise<void>;
}
export const ThemeContext = createContext<ThemeContextValue | null>(null);
export function useAppearance() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('Тема приложения не настроена');
  return context;
}
export const useTheme = () => useAppearance().theme;
export function useThemedStyles<T>(create: (theme: ThemeDefinition) => T): T {
  const theme = useTheme();
  return useMemo(() => create(theme), [create, theme]);
}
