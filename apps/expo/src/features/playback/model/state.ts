import { errorMessage } from '@/shared/lib';
import { showToast } from '@/shared/toast/index.events';
import { useSyncExternalStore } from 'react';
let error: string | undefined;
const listeners = new Set<() => void>();
export function playbackError(message: string | undefined) {
  const next = message ? errorMessage(message) : undefined;
  if (next && next !== error) showToast({ message: next, tone: 'error' });
  error = next;
  for (const listener of listeners) listener();
}
export function usePlaybackError() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => error,
  );
}
