const listeners = new Set<(kind: string) => void>();
export const dataEvents = {
  subscribe(listener: (kind: string) => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  emit(kind: string) {
    for (const listener of listeners) listener(kind);
  },
};
