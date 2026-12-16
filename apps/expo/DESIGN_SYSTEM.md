# Tonezen design system

## Themes and appearance

`src/shared/theme` owns theme definitions, semantic colors and shared foundations. Two themes ship by default: `tonezen-light` and `tonezen-dark`. The initial mode is `system`; explicit light/dark overrides and the selected theme for each mode are device preferences, persisted with the existing SQLite KV store under `tonezen.appearance.v1`. They do not depend on authentication or network access.

Profile → Appearance exposes the mode and a preview/selection for each mode's themes. System appearance changes update the active theme while mode is system; an explicit mode stays selected. Missing/removed theme IDs fall back to that mode's default. Preference writes are serialized; a failed write reports an error through the shared toast queue.

The provider synchronizes React components, Expo Router navigation and the status bar. Fields use the active mode for the iOS keyboard. App native appearance is automatic; light/dark splash backgrounds are configured separately. Applying the native appearance/splash config requires regenerating/rebuilding native projects. No runtime appearance verification has been performed for this revision.

## Semantic color roles

| Token | Purpose |
| --- | --- |
| canvas | Screen background |
| surface / elevated | Cards, fields, sheets and raised elements |
| text / muted | Main and supporting text |
| accent / onAccent | Interactive accent and readable content on its fill |
| border | Neutral outlines and separators |
| danger / warning / success | Semantic states |
| scrim / transparent | Modal backdrop and transparent controls |
| artwork.book / artwork.music | Theme-specific cover gradients |
| feedback | Background, outline and text/icon colors for each toast tone |

Do not use hue names or hardcoded hex colors in screens/components. ESLint rejects literal hex colors outside shared/theme. Keep foreground/background pairs together: filled accent controls always use onAccent, and toast content uses its tone's foreground. A preview renders the preview theme's tokens, independently of the active theme.

## Foundations and controls

`foundations.ts` defines spacing, corner radii, typography, touch/control sizes, animation timing, disabled/pressed opacity and overlay layers. Core controls consume these shared values. Screen composition may set layout-specific geometry; new visual roles belong in the foundation/theme contract rather than local palettes.

Use the public shared/ui components: Field, Button, IconButton, ChoiceChip, Card, Notice, SettingsRow, ScreenHeader, ActionMenu and ProgressLine. Inputs retain floating labels, focus/filled/error/disabled states and password visibility. Errors belong to Field.error or the toast queue, as described in the client flow contract. Notice is informational.

## Reactive styles

Use `useTheme()` inside React components to read semantic colors. `useUi()` supplies common themed typography/layout/control styles. For feature-specific styles, define a module-level factory accepting ThemeDefinition and call `useThemedStyles(factory)` from the component. Factories are memoized per active immutable theme; do not capture theme colors in a static StyleSheet or mutate a global palette.

```tsx
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({ panel: { backgroundColor: colors.surface } });

function Panel() {
  const styles = useThemedStyles(createStyles);
  return <View style={styles.panel} />;
}
```

Theme hooks/providers are UI infrastructure. Background/native playback continues to use UI-free entrypoints and must not initialize appearance or mount React providers.

## Adding a theme

Add a complete ThemeDefinition to the immutable themes registry, including its mode, unique ID, Russian display name, color roles, artwork and feedback palettes. Keep both built-in defaults available. The Appearance screen lists the registry by mode automatically; no screen-specific color conditions are needed. Check text/background contrast and enabled, focused, error, disabled, pressed and selected states in both modes. Keep these checks separate from claims of runtime verification.

## Insets and layout density

Page has explicit safe-area edges. Tab pages own the top edge; the tabbar owns the bottom edge. Auth owns both; detail pages rely on native headers and the root footer, and modal sheets own their own bottom safe area. Never add a second bottom inset or tabbar-height spacer to an already bounded scene. Scroll/list automatic inset adjustment is disabled because the shell owns chrome space.

The shared content gutter is 16 horizontally and 12 vertically, with 12 between blocks. Cards use 12 padding/gaps; a settings group sets gap to zero around separated rows. Headers align to the same horizontal gutter. Keep touch areas at least 48; reduce surrounding whitespace rather than shrinking controls below that size.
