import {
  getExistingDownloadTasks,
  completeHandler,
  setConfig,
} from '@kesha-antonov/react-native-background-downloader';
import { File } from 'expo-file-system';
import { listDownloads, saveDownload } from '../model/downloadStorage';
import { nativeTasks, attachTransfer, failTransfer } from './nativeTransfers';
import type { TransferHooks } from './nativeTransfers';
export async function recoverNativeDownloads(hooks: TransferHooks): Promise<void> {
  setConfig({
    maxParallelDownloads: 1,
    showNotificationsEnabled: true,
    notificationsGrouping: {
      enabled: true,
      texts: {
        downloadTitle: 'Tonezen',
        downloadStarting: 'Подготовка загрузки…',
        downloadProgress: 'Загрузка: {progress}%',
        downloadPaused: 'Приостановлено',
        downloadFinished: 'Загружено',
        downloadCancel: 'Отмена',
        groupTitle: 'Загрузки',
        groupText: 'Загружается файлов: {count}',
      },
    },
  });
  const existing = await getExistingDownloadTasks();
  const rows = await listDownloads();
  const completed = new Set<string>();
  for (const task of existing) {
    const row = rows.find((item) => item.id === task.id);
    if (!row) {
      await task.stop();
      continue;
    }
    if (task.state === 'DONE') {
      const partial = new File(row.uri + '.part');
      const final = new File(row.uri);
      if (partial.exists) await partial.move(final);
      if (final.exists && final.size > 0)
        await saveDownload({ ...row, state: 'done', bytes: final.size });
      else await failTransfer(row, 'Файл загрузки недоступен', hooks);
      completed.add(row.id);
      await completeHandler(row.id);
      continue;
    }
    if (task.state === 'FAILED' || task.state === 'STOPPED') {
      await task.stop();
      await failTransfer(row, 'Загрузка прервана. Повторите попытку.', hooks);
      completed.add(row.id);
      continue;
    }
    attachTransfer(task, row, hooks);
    if (task.state === 'PAUSED') await saveDownload({ ...row, state: 'paused' });
  }
  for (const row of rows) {
    if (completed.has(row.id)) continue;
    if (row.state === 'active' && !nativeTasks.has(row.id))
      await saveDownload({ ...row, state: 'queued' });
    if (row.state === 'done' && !new File(row.uri).exists)
      await saveDownload({ ...row, state: 'error', error: 'Файл удалён' });
  }
}
