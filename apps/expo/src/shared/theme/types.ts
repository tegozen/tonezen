export type ColorMode = 'light' | 'dark';
export type ThemeMode = ColorMode | 'system';
export interface ThemeColors {
  readonly canvas: string;
  readonly surface: string;
  readonly elevated: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly onAccent: string;
  readonly warning: string;
  readonly success: string;
  readonly border: string;
  readonly danger: string;
  readonly scrim: string;
  readonly transparent: string;
}
export interface FeedbackColors {
  readonly background: string;
  readonly border: string;
  readonly color: string;
}
export interface ThemeDefinition {
  readonly id: string;
  readonly name: string;
  readonly mode: ColorMode;
  readonly colors: Readonly<ThemeColors>;
  readonly artwork: {
    readonly book: readonly [string, string, string];
    readonly music: readonly [string, string, string];
  };
  readonly feedback: Readonly<
    Record<'success' | 'info' | 'warning' | 'error', Readonly<FeedbackColors>>
  >;
}
export interface ThemePreferences {
  readonly mode: ThemeMode;
  readonly lightTheme: string;
  readonly darkTheme: string;
}
