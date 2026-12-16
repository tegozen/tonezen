import { z } from 'zod';
import type { Catalog, CatalogTrack } from '../model/catalog';
import { readCache, writeCache } from '@/shared/api';
export async function musicWave(catalog: Catalog): Promise<CatalogTrack[]> {
  const albums = new Set(catalog.albums.map((book) => book.id));
  const tracks = catalog.tracks.filter((track) => albums.has(track.book_id));
  const previous =
    (await readCache('music-wave', (value) => z.array(z.string()).parse(value))) ?? [];
  const byId = new Map(tracks.map((track) => [track.id, track]));
  const existing = previous.flatMap((id) => {
    const track = byId.get(id);
    return track ? [track] : [];
  });
  const missing = tracks.filter((track) => !previous.includes(track.id));
  for (let i = missing.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const first = missing[i];
    const second = missing[j];
    if (first && second) {
      missing[i] = second;
      missing[j] = first;
    }
  }
  const wave = [...existing, ...missing];
  await writeCache(
    'music-wave',
    wave.map((track) => track.id),
  );
  return wave;
}
