import { Text } from 'react-native';
import { useAppearance } from '@/shared/theme';
import type { ThemeMode } from '@/shared/theme';
import { useAction } from '@/shared/lib';
import { Page, Card, SegmentedControl, useUi } from '@/shared/ui';
export default function AppearanceScreen() {
  const ui = useUi();
  const { preferences, setPreferences } = useAppearance();
  const action = useAction({ invalidate: false });
  const modes: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: 'Как в системе' },
    { value: 'light', label: 'Светлый' },
    { value: 'dark', label: 'Тёмный' },
  ];
  return (
    <Page>
      <Text style={ui.muted}>РЕЖИМ</Text>
      <Card>
        <SegmentedControl
          options={modes}
          value={preferences.mode}
          disabled={action.isPending}
          onChange={(mode) => action.mutate(() => setPreferences({ ...preferences, mode }))}
        />
        <Text style={ui.muted}>
          {preferences.mode === 'system'
            ? 'Оформление меняется вместе с настройками устройства.'
            : 'Выбранный режим используется независимо от системы.'}
        </Text>
      </Card>
    </Page>
  );
}
