import type { ThemeDefinition, ColorMode, ThemePreferences } from './types';
export const lightTheme: ThemeDefinition = {
  id: 'tonezen-light',
  name: 'Tonezen Светлая',
  mode: 'light',
  colors: {
    canvas: '#f4f7f9',
    surface: '#ffffff',
    elevated: '#e8eef2',
    text: '#15232c',
    muted: '#526575',
    accent: '#006d64',
    onAccent: '#ffffff',
    warning: '#805000',
    success: '#237042',
    border: '#8393a1',
    danger: '#b42335',
    scrim: '#10253166',
    transparent: 'transparent',
  },
  artwork: { book: ['#deecef', '#c4dde2', '#b6d0d6'], music: ['#d4f1ed', '#b4e1df', '#8dc6cf'] },
  feedback: {
    success: { background: '#e7f5e9', border: '#cee5d2', color: '#315f39' },
    info: { background: '#e8f1ff', border: '#cedff5', color: '#24538c' },
    warning: { background: '#fff4d6', border: '#eadbad', color: '#805000' },
    error: { background: '#fde5e7', border: '#edcbd0', color: '#a91e2e' },
  },
};
export const darkTheme: ThemeDefinition = {
  id: 'tonezen-dark',
  name: 'Tonezen Тёмная',
  mode: 'dark',
  colors: {
    canvas: '#0f172a',
    surface: '#172033',
    elevated: '#243247',
    text: '#f8fafc',
    muted: '#a7b5c8',
    accent: '#5eead4',
    onAccent: '#082a28',
    warning: '#fcd34d',
    success: '#86efac',
    border: '#60738f',
    danger: '#fda4af',
    scrim: '#00000099',
    transparent: 'transparent',
  },
  artwork: { book: ['#23414e', '#142832', '#08121e'], music: ['#164e63', '#0d303c', '#020617'] },
  feedback: {
    success: { background: '#17382c', border: '#2c6046', color: '#a2e8b3' },
    info: { background: '#152e48', border: '#315471', color: '#b2d8ff' },
    warning: { background: '#3a3019', border: '#6e5628', color: '#f6d880' },
    error: { background: '#42232e', border: '#79404d', color: '#ffc0c8' },
  },
};
// Add themes here; each mode must retain its default theme.
export const themes: readonly ThemeDefinition[] = [lightTheme, darkTheme];
export const defaultPreferences: ThemePreferences = {
  mode: 'system',
  lightTheme: lightTheme.id,
  darkTheme: darkTheme.id,
};
export function resolveTheme(
  preferences: ThemePreferences,
  systemMode: ColorMode,
): ThemeDefinition {
  const mode = preferences.mode === 'system' ? systemMode : preferences.mode;
  const id = mode === 'light' ? preferences.lightTheme : preferences.darkTheme;
  return (
    themes.find((theme) => theme.id === id && theme.mode === mode) ??
    (mode === 'light' ? lightTheme : darkTheme)
  );
}
export function parsePreferences(input: string | null): ThemePreferences {
  if (!input) return defaultPreferences;
  try {
    const value: unknown = JSON.parse(input);
    if (!value || typeof value !== 'object') return defaultPreferences;
    const mode =
      'mode' in value && ['system', 'light', 'dark'].includes(String(value.mode))
        ? (value.mode as ThemePreferences['mode'])
        : 'system';
    const light =
      'lightTheme' in value
        ? themes.find((theme) => theme.id === value.lightTheme && theme.mode === 'light')
        : undefined;
    const dark =
      'darkTheme' in value
        ? themes.find((theme) => theme.id === value.darkTheme && theme.mode === 'dark')
        : undefined;
    return { mode, lightTheme: light?.id ?? lightTheme.id, darkTheme: dark?.id ?? darkTheme.id };
  } catch {
    return defaultPreferences;
  }
}
