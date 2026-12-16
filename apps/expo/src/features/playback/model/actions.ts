import type { Catalog, Progress } from '@/entities/library';
import { conflicts, resumeTarget } from '@/entities/library';
import {
  bookTracks,
  chooseProgress,
  progressFor,
  writeProgress,
} from '@/entities/library/index.runtime';
import { activeOwner } from '@/shared/auth';
import { playQueue, persistPosition } from './commands';
export interface PlaybackDecisions {
  confirm: (title: string, message: string) => Promise<boolean>;
  conflict: (local: Progress) => Promise<'device' | 'cloud' | undefined>;
}
export async function playBook(
  catalog: Catalog,
  bookId: string,
  decisions: PlaybackDecisions,
  trackId?: string,
  cycleResume = false,
): Promise<void> {
  await persistPosition();
  const owner = await activeOwner();
  let heads = await progressFor(owner);
  let head = heads.find((row) => row.bookId === bookId);
  if (head && conflicts(head)) {
    const choice = await decisions.conflict(head);
    if (!choice) return;
    await chooseProgress(owner, bookId, choice);
    heads = await progressFor(owner);
    head = heads.find((row) => row.bookId === bookId);
  }
  const cycle = catalog.cycles.find((row) => row.books.some((book) => book.id === bookId));
  const books = cycle?.books ?? [];
  const bookIndex = books.findIndex((book) => book.id === bookId);
  if (!cycleResume) {
    const later = heads
      .filter(
        (row) =>
          (row.positionMs > 0 ||
            bookTracks(catalog, row.bookId).findIndex((track) => track.id === row.trackId) > 0) &&
          books.slice(bookIndex + 1).some((book) => book.id === row.bookId) &&
          row.updatedAt >= (head?.updatedAt ?? 0),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (
      later &&
      !(await decisions.confirm(
        'Вернуться к более ранней книге?',
        'Вы уже слушаете «' + (books.find((book) => book.id === later.bookId)?.title ?? '') + '».',
      ))
    )
      return;
  }
  const tracks = bookTracks(catalog, bookId);
  const target = resumeTarget(tracks, head);
  if (!target) throw new Error('В книге нет глав');
  let selected = target.track;
  let position = target.positionMs;
  if (trackId) {
    const candidate = tracks.find((track) => track.id === trackId);
    if (!candidate) throw new Error('Глава не найдена');
    selected = candidate;
    position = head?.trackId === trackId ? head.positionMs : 0;
    const savedIndex = tracks.findIndex((track) => track.id === head?.trackId);
    if (
      savedIndex > tracks.findIndex((track) => track.id === trackId) &&
      !(await decisions.confirm(
        'Начать более раннюю главу?',
        'Сохранённая позиция книги изменится.',
      ))
    )
      return;
  }
  const ordered = books.length ? books.flatMap((book) => bookTracks(catalog, book.id)) : tracks;
  await playQueue(
    ordered.map((track) => track.id),
    ordered.findIndex((track) => track.id === selected.id),
    position,
  );
}
export async function playCycle(
  catalog: Catalog,
  cycleId: string,
  decisions: PlaybackDecisions,
): Promise<void> {
  const cycle = catalog.cycles.find((row) => row.id === cycleId);
  if (!cycle) return;
  const heads = await progressFor(await activeOwner());
  const recent = heads
    .filter(
      (head) =>
        (head.positionMs > 0 ||
          bookTracks(catalog, head.bookId).findIndex((track) => track.id === head.trackId) > 0) &&
        cycle.books.some((book) => book.id === head.bookId),
    )
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const bookId = recent?.bookId ?? cycle.books[0]?.id;
  if (bookId) await playBook(catalog, bookId, decisions, undefined, true);
}
export async function markBook(catalog: Catalog, bookId: string, listened: boolean): Promise<void> {
  const tracks = bookTracks(catalog, bookId);
  const track = listened ? tracks[tracks.length - 1] : tracks[0];
  if (!track) return;
  await writeProgress(
    await activeOwner(),
    bookId,
    track.id,
    listened ? (track.duration_ms ?? 1) : 0,
  );
}
