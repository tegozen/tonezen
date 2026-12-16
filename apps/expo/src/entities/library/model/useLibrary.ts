import type { Catalog } from './catalog';
import { musicWave } from '../api/musicWave';
import { useQuery } from '@tanstack/react-query';
import { cachedCatalog } from '../api/catalogRepository';
import { progressFor } from './progressRepository';
import { useSession } from '@/shared/auth';
export function useCatalog() {
  return useQuery({ queryKey: ['catalog'], queryFn: cachedCatalog });
}
export function useProgress() {
  const { session } = useSession();
  const owner = session?.user.id ?? 'local';
  return useQuery({ queryKey: ['progress', owner], queryFn: () => progressFor(owner) });
}

export function useWave(catalog: Catalog | undefined) {
  const ids = catalog?.tracks.map((track) => track.id).join(',') ?? '';
  return useQuery({
    queryKey: ['music-wave', ids],
    enabled: !!catalog,
    queryFn: () => (catalog ? musicWave(catalog) : Promise.resolve([])),
  });
}
