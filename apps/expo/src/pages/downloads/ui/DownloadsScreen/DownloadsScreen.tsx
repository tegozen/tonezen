import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useAction } from '@/shared/lib';
import { useDownloads, controlDownload } from '@/entities/download/index.runtime';
import { Button, IconButton, ProgressLine, ScreenHeader, useUi } from '@/shared/ui';
export default function DownloadsScreen() {
  const ui = useUi();
  const { data: downloads } = useDownloads();
  const action = useAction();
  const active = downloads?.filter((row) => row.state !== 'done') ?? [];
  const done = downloads?.filter((row) => row.state === 'done') ?? [];
  const rows = [...active, ...done];
  return (
    <SafeAreaView edges={['top']} style={ui.screen}>
      <ScreenHeader title="Загрузки" />
      <FlashList
        contentInsetAdjustmentBehavior="never"
        data={rows}
        keyExtractor={(row) => row.id}
        contentContainerStyle={ui.content}
        ListEmptyComponent={<Text style={ui.muted}>Загрузок пока нет.</Text>}
        renderItem={({ item: row, index }) => (
          <View style={{ gap: 10, paddingVertical: 8 }}>
            {index === 0 && active.length ? (
              <View style={ui.stack}>
                <Text style={ui.heading}>Сейчас</Text>
                <Button
                  secondary
                  title="Остановить все загрузки"
                  onPress={() =>
                    action.mutate(async () => {
                      for (const entry of active) await controlDownload(entry.id, 'remove');
                    })
                  }
                />
              </View>
            ) : null}
            {index === active.length && done.length ? (
              <Text style={ui.heading}>Загружено</Text>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={ui.grow}>
                <Text numberOfLines={2} style={ui.heading}>
                  {row.title}
                </Text>
                <Text style={ui.muted}>
                  {row.state === 'done'
                    ? 'На устройстве'
                    : row.state === 'queued'
                      ? 'В очереди'
                      : row.state === 'paused'
                        ? 'Приостановлено'
                        : row.state === 'error'
                          ? (row.error ?? 'Ошибка загрузки')
                          : row.total
                            ? `${Math.floor((row.bytes / row.total) * 100)}%`
                            : 'Загрузка…'}
                </Text>
              </View>
              {row.state === 'active' ? (
                <IconButton
                  icon="pause"
                  label="Приостановить"
                  onPress={() => action.mutate(() => controlDownload(row.id, 'pause'))}
                />
              ) : null}
              {row.state === 'paused' || row.state === 'error' ? (
                <IconButton
                  icon="play"
                  label="Продолжить"
                  onPress={() => action.mutate(() => controlDownload(row.id, 'resume'))}
                />
              ) : null}
              <IconButton
                icon={row.state === 'done' ? 'trash-outline' : 'close'}
                label={row.state === 'done' ? 'Удалить загрузку' : 'Отменить загрузку'}
                onPress={() => action.mutate(() => controlDownload(row.id, 'remove'))}
              />
            </View>
            <ProgressLine
              percent={row.state === 'done' ? 100 : row.total ? (row.bytes / row.total) * 100 : 0}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
