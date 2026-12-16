import { useQuery } from '@tanstack/react-query';
import { cachedWatches } from '../api/bookWatchRepository';
import { useSession } from '@/shared/auth';
export function useWatches() {
  const { session } = useSession();
  const owner = session?.user.id ?? 'local';
  return useQuery({
    queryKey: ['watches', owner],
    enabled: !!session,
    queryFn: () => cachedWatches(owner),
  });
}
