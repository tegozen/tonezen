import { Text } from 'react-native';
import { useAction } from '@/shared/lib';
import { useDownloads, controlDownload } from '@/entities/download/index.runtime';
import { stop, confirm } from '@/features/playback/index.runtime';
import { Page, Button, Card, useUi } from '@/shared/ui';
export default function StorageScreen() {
  const ui = useUi();
  const { data: downloads } = useDownloads();
  const action = useAction();
  const bytes = (downloads ?? [])
    .filter((row) => row.state === 'done')
    .reduce((n, row) => n + row.bytes, 0);
  return (
    <Page>
      <Text style={ui.muted}>НА УСТРОЙСТВЕ</Text>
      <Card>
        <Text style={ui.heading}>Скачано: {(bytes / 1024 / 1024).toFixed(1)} МБ</Text>
        <Text style={ui.muted}>Удаление аудио сохраняет прогресс прослушивания.</Text>
      </Card>
      <Text style={ui.muted}>ОЧИСТКА</Text>
      <Button
        secondary
        title="Удалить все аудиофайлы"
        disabled={action.isPending}
        onPress={() =>
          action.mutate(async () => {
            if (
              !(await confirm(
                'Удалить все загрузки?',
                'Для повторного скачивания потребуется сеть.',
              ))
            )
              return;
            await stop();
            for (const row of downloads ?? []) await controlDownload(row.id, 'remove');
          })
        }
      />
    </Page>
  );
}
