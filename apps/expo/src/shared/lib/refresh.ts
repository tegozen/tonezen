let refreshHandler: (() => Promise<void>) | undefined;
export function registerRefresh(handler: () => Promise<void>): () => void {
  refreshHandler = handler;
  return () => {
    if (refreshHandler === handler) refreshHandler = undefined;
  };
}
export function requestRefresh(): Promise<void> {
  return refreshHandler?.() ?? Promise.resolve();
}
