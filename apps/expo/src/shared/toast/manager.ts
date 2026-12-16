export type ToastTone = 'success' | 'info' | 'warning' | 'error';
export type ToastOptions = { message: string; duration?: number; tone?: ToastTone };
export type ToastEntry = ToastOptions & { id: number };
let sequence = 0;
let entries: readonly ToastEntry[] = [];
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((listener) => listener());
}
export function showToast(options: string | ToastOptions): number {
  const normalized = typeof options === 'string' ? { message: options } : options;
  const duplicate = entries.find(
    (entry) => entry.message === normalized.message && entry.tone === normalized.tone,
  );
  if (duplicate) return duplicate.id;
  const entry = {
    ...(typeof options === 'string' ? { message: options } : options),
    id: ++sequence,
  };
  entries = [...entries, entry];
  notify();
  return entry.id;
}
export function dismissToast(id: number) {
  entries = entries.filter((entry) => entry.id !== id);
  notify();
}
export function clearToasts() {
  entries = [];
  notify();
}
export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getToastEntries() {
  return entries;
}

export function dismissToasts(ids: readonly number[]) {
  const removed = new Set(ids);
  entries = entries.filter((entry) => !removed.has(entry.id));
  notify();
}

let hosts: string[] = [];
export function registerToastHost(id: string) {
  hosts = [...hosts, id];
  notify();
  return () => {
    hosts = hosts.filter((host) => host !== id);
    notify();
  };
}
export const getActiveToastHost = () => hosts.at(-1);
