export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  compact: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
export const radius = { sm: 8, control: 14, card: 20, sheet: 24, pill: 999 } as const;
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '400' },
  input: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
} as const;
export const sizing = {
  touch: 48,
  button: 52,
  field: 60,
  multiline: 120,
  avatar: 64,
  player: 64,
  toastMax: 440,
} as const;
export const motion = {
  fast: 160,
  enter: 200,
  exit: 220,
  toast: 4000,
  spring: { stiffness: 240, damping: 28, mass: 1 },
} as const;
export const opacity = { disabled: 0.45, pressed: 0.75 } as const;
export const layers = { overlay: 100, toast: 9999 } as const;
