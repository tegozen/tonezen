import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { useFormAction, validateFields, required } from '@/shared/lib';
import { useCatalog } from '@/entities/library/index.runtime';
import { useWatches, saveWatch } from '@/entities/book-watch/index.runtime';
import { useSession } from '@/shared/auth';

import { Page, Button, Field, Switch, useUi } from '@/shared/ui';
export default function WatchSettingsScreen() {
  const ui = useUi();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const { data: catalog } = useCatalog();
  const { data: snapshot } = useWatches();
  const action = useFormAction();
  const watch = snapshot?.watches.find((row) => row.cycle_id === id);
  const cycle = catalog?.cycles.find((row) => row.id === id);
  const [title, setTitle] = useState<string>();
  const [baza, setBaza] = useState<string>();
  const [all, setAll] = useState<string>();
  const [enabled, setEnabled] = useState<boolean>();
  const [saved, setSaved] = useState(false);
  const display = title ?? watch?.display_title ?? cycle?.title ?? '';
  const bazaValue =
    baza ??
    watch?.queries
      .filter((q) => q.provider === 'baza_knig')
      .map((q) => q.query)
      .join('\n') ??
    cycle?.title ??
    '';
  const allValue =
    all ??
    watch?.queries
      .filter((q) => q.provider === 'allbookerka')
      .map((q) => q.query)
      .join('\n') ??
    cycle?.title ??
    '';
  const active = enabled ?? watch?.enabled ?? true;
  return (
    <Page title="Настройки новых книг">
      <Field
        label="Название цикла"
        value={display}
        error={action.errors.title}
        editable={!action.isPending}
        onChangeText={(value) => {
          setTitle(value);
          action.clearField('title');
        }}
      />
      <Field
        label="База книг: запросы по одному на строку"
        multiline
        value={bazaValue}
        error={action.errors.baza}
        editable={!action.isPending}
        onChangeText={(value) => {
          setBaza(value);
          action.clearField('baza');
        }}
      />
      <Field
        label="Аудиокниги: запросы по одному на строку"
        multiline
        value={allValue}
        error={action.errors.all}
        editable={!action.isPending}
        onChangeText={(value) => {
          setAll(value);
          action.clearField('all');
        }}
      />
      <Switch
        label="Проверка новых книг"
        description="Проверять появление новых книг в цикле"
        value={active}
        disabled={action.isPending}
        onValueChange={(value) => {
          setEnabled(value);
          setSaved(false);
        }}
      />
      <Button
        title="Сохранить"
        disabled={action.isPending}
        onPress={() =>
          action.mutate(async () => {
            const bazaQueries = bazaValue
              .split('\n')
              .map((value) => value.trim())
              .filter(Boolean);
            const allQueries = allValue
              .split('\n')
              .map((value) => value.trim())
              .filter(Boolean);
            const tooMany = bazaQueries.length + allQueries.length > 40;
            validateFields({
              title:
                required(display, 'Укажите название') ??
                (display.length > 200 ? 'Не более 200 символов' : undefined),
              baza: tooMany
                ? 'Не более 40 запросов суммарно'
                : bazaQueries.some((value) => value.length > 200)
                  ? 'Не более 200 символов в запросе'
                  : undefined,
              all: tooMany
                ? 'Не более 40 запросов суммарно'
                : allQueries.some((value) => value.length > 200)
                  ? 'Не более 200 символов в запросе'
                  : undefined,
            });
            const queries = [
              ...bazaValue.split('\n').map((query) => ({
                provider: 'baza_knig' as const,
                query: query.trim(),
                enabled: true,
              })),
              ...allValue.split('\n').map((query) => ({
                provider: 'allbookerka' as const,
                query: query.trim(),
                enabled: true,
              })),
            ].filter((query) => query.query);
            await saveWatch(session?.user.id ?? '', id, {
              display_title: display,
              enabled: active,
              queries,
            });
            setSaved(true);
          })
        }
      />
      {saved ? <Text style={ui.muted}>Настройки сохранены.</Text> : null}
    </Page>
  );
}
