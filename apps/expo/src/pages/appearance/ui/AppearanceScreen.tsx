import { Text, View } from 'react-native';
import { useAppearance } from '@/shared/theme';
import type { ThemeMode } from '@/shared/theme';
import { useAction } from '@/shared/lib';
import { Page, Card, ChoiceChip, useUi } from '@/shared/ui';
export default function AppearanceScreen() {
  const ui = useUi();
  const { preferences, setPreferences } = useAppearance();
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
    </Page>
  );
}
