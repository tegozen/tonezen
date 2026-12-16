import { z } from 'zod';
export const bookSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  slug: z.string().optional(),
  content_type: z.enum(['audiobook', 'music']),
  author: z.string().nullable().optional(),
  cover_path: z.string().nullable().optional(),
});
export const cycleSchema = z
  .object({
    id: z.string().uuid(),
    title: z.string(),
    books: z.array(bookSchema),
    book_order: z.array(z.string()).nullable().optional(),
  })
  .transform((cycle) => {
    const ordered = (cycle.book_order ?? []).flatMap((slug) =>
      cycle.books.filter((book) => book.slug === slug),
    );
    return { ...cycle, books: ordered.length ? ordered : cycle.books };
  });
export const trackSchema = z.object({
  id: z.string().uuid(),
  book_id: z.string().uuid(),
  sort_order: z.number(),
  title: z.string().nullable(),
  artist: z.string().nullable().optional(),
  filename: z.string(),
  duration_ms: z.number().nullable(),
});
export type Book = z.infer<typeof bookSchema>;
export type Cycle = z.infer<typeof cycleSchema>;
export type CatalogTrack = z.infer<typeof trackSchema>;
export interface Catalog {
  cycles: Cycle[];
  albums: Book[];
  tracks: CatalogTrack[];
}
export const catalogSchema = z.object({
  cycles: z.array(cycleSchema),
  albums: z.array(bookSchema),
  tracks: z.array(trackSchema),
});
