import type { createDownloadTask } from '@kesha-antonov/react-native-background-downloader';
import { completeHandler } from '@kesha-antonov/react-native-background-downloader';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { saveDownload } from '../model/downloadStorage';
import type { Download } from '../model/downloadStorage';

export type NativeTask = ReturnType<typeof createDownloadTask>;
export const nativeTasks = new Map<string, NativeTask>();
export interface TransferHooks {
  settle: (id: string, uri?: string, error?: Error) => void;
  pump: () => Promise<void>;
}
export async function failTransfer(row: Download, message: string, hooks: TransferHooks) {
  const localized = /[А-Яа-яЁё]/.test(message) ? message : 'Ошибка загрузки. Повторите попытку.';
  try {
    await saveDownload({ ...row, state: 'error', error: localized });
  } finally {
    hooks.settle(row.id, undefined, new Error(localized));
  }
}
export function attachTransfer(
  task: NativeTask,
  row: Download,
  hooks: TransferHooks,
  fallbackUrl?: string,
): void {
  nativeTasks.set(row.id, task);
  function reject(error: unknown) {
    hooks.settle(row.id, undefined, error instanceof Error ? error : new Error('Ошибка загрузки'));
  }
  async function finish(action: () => Promise<void>) {
    try {
      await action();
    } catch (error) {
      reject(error);
    } finally {
      nativeTasks.delete(row.id);
      try {
        await completeHandler(row.id);
        await hooks.pump();
      } catch (error) {
        reject(error);
      }
    }
  }
  task.progress(({ bytesDownloaded, bytesTotal }) => {
    if (nativeTasks.get(row.id) !== task || task.state === 'PAUSED' || row.state === 'done') return;
    row = { ...row, state: 'active', bytes: bytesDownloaded, total: bytesTotal };
    void saveDownload(row).catch(reject);
  });
  task.done(() => {
    if (nativeTasks.get(row.id) !== task) return;
    void finish(async () => {
      try {
        const partial = new File(row.uri + '.part');
        if (
          !partial.exists ||
          partial.size === 0 ||
          (task.bytesTotal > 0 && partial.size !== task.bytesTotal)
        ) {
          throw new Error('Файл загрузки неполный');
        }
        await partial.move(new File(row.uri));
        row = { ...row, state: 'done', bytes: new File(row.uri).size };
        await saveDownload(row);
        hooks.settle(row.id, row.uri);
      } catch (error) {
        await failTransfer(
          row,
          error instanceof Error ? error.message : 'Ошибка сохранения',
          hooks,
        );
      }
    });
  });
  task.error(({ error, errorCode }) => {
    if (nativeTasks.get(row.id) !== task) return;
    void finish(async () => {
      if ((errorCode === 401 || errorCode === 403) && row.attempt < 1) {
        await saveDownload({ ...row, state: 'queued', attempt: row.attempt + 1 });
      } else if (Platform.OS === 'ios' && errorCode === -1 && fallbackUrl) {
        // Some iOS background sessions fail before creating a task (code -1).
        // Use the foreground file transfer as a one-time fallback; do not retry
        // indefinitely or report that the user cancelled the download.
        try {
          const partial = new File(row.uri + '.part');
          await File.downloadFileAsync(fallbackUrl, partial, { idempotent: true });
          if (!partial.exists || partial.size === 0) throw new Error('Файл загрузки пуст');
          await partial.move(new File(row.uri));
          row = { ...row, state: 'done', bytes: new File(row.uri).size, error: undefined };
          await saveDownload(row);
          hooks.settle(row.id, row.uri);
        } catch (fallbackError) {
          await failTransfer(
            row,
            fallbackError instanceof Error ? fallbackError.message : 'Ошибка загрузки',
            hooks,
          );
        }
      } else {
        await failTransfer(row, error, hooks);
      }
    });
  });
}
