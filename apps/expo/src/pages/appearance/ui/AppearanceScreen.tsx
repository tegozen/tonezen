import { Pressable, Text, View } from 'react-native';
import { useAppearance, themes, spacing, radius } from '@/shared/theme';
import type { ThemeDefinition, ThemeMode } from '@/shared/theme';
import { useAction } from '@/shared/lib';
import { Page, Card, ChoiceChip, useUi } from '@/shared/ui';
function ThemePreview({
  theme,
  selected,
  onPress,
}: {
  theme: ThemeDefinition;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = theme;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={theme.name}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: radius.card,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.accent : colors.border,
        padding: spacing.md,
        gap: spacing.sm,
        backgroundColor: colors.canvas,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{theme.name}</Text>
        <Text style={{ color: colors.accent }}>{selected ? '✓' : ''}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {[colors.surface, colors.elevated, colors.accent, colors.danger].map((color) => (
          <View
            key={color}
            style={{
              backgroundColor: color,
              width: 32,
              height: 32,
              borderRadius: radius.sm,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            backgroundColor: colors.surface,
            flex: 1,
            borderRadius: radius.control,
            padding: spacing.sm,
          }}
        >
          <Text style={{ color: colors.muted }}>Ваша библиотека</Text>
        </View>
        <View
          style={{
            backgroundColor: colors.accent,
            borderRadius: radius.control,
            padding: spacing.sm,
          }}
        >
          <Text style={{ color: colors.onAccent }}>Играть</Text>
        </View>
      </View>
    </Pressable>
  );
}
export default function AppearanceScreen() {
  const ui = useUi();
  const { preferences, theme, setPreferences } = useAppearance();
  const action = useAction({ invalidate: false });
  const modes: readonly [ThemeMode, string][] = [
    ['system', 'Как в системе'],
    ['light', 'Светлый'],
    ['dark', 'Тёмный'],
  ];
  return (
    <Page>
      <Text style={ui.muted}>РЕЖИМ</Text>
      <Card>
        <View style={ui.row}>
          {modes.map(([mode, title]) => (
            <ChoiceChip
              key={mode}
              title={title}
              selected={preferences.mode === mode}
              onPress={() => action.mutate(() => setPreferences({ ...preferences, mode }))}
            />
          ))}
        </View>
        <Text style={ui.muted}>
          {preferences.mode === 'system'
            ? 'Оформление меняется вместе с настройками устройства.'
            : 'Выбранный режим используется независимо от системы.'}
        </Text>
      </Card>
      {(['light', 'dark'] as const).map((mode) => (
        <View key={mode} style={ui.stack}>
          <Text style={ui.muted}>
            {mode === 'light' ? 'ТЕМА СВЕТЛОГО РЕЖИМА' : 'ТЕМА ТЁМНОГО РЕЖИМА'}
          </Text>
          {themes
            .filter((entry) => entry.mode === mode)
            .map((entry) => (
              <ThemePreview
                key={entry.id}
                theme={entry}
                selected={
                  (mode === 'light' ? preferences.lightTheme : preferences.darkTheme) === entry.id
                }
                onPress={() =>
                  action.mutate(() =>
                    setPreferences({
                      ...preferences,
                      [mode === 'light' ? 'lightTheme' : 'darkTheme']: entry.id,
                    }),
                  )
                }
              />
            ))}
        </View>
      ))}
      <Text style={ui.muted}>Сейчас: {theme.name}</Text>
    </Page>
  );
}
