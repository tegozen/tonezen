import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { listDownloads, subscribeDownloads } from './downloadStorage';
export function useDownloads() {
  const client = useQueryClient();
  useEffect(
    () =>
      subscribeDownloads(() => {
        void client.invalidateQueries({ queryKey: ['downloads'] });
      }),
    [client],
  );
  return useQuery({ queryKey: ['downloads'], queryFn: listDownloads });
}
