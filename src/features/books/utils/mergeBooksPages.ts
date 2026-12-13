import type { Book, BooksPage } from '../types/book.types';

/**
 * Removes duplicate books by `book.id` while preserving first-seen order.
 */
export function dedupeBooksById(books: Book[]): Book[] {
  const seen = new Set<string>();
  const unique: Book[] = [];

  for (const book of books) {
    if (!book.id || seen.has(book.id)) {
      continue;
    }
    seen.add(book.id);
    unique.push(book);
  }

  return unique;
}

/**
 * Pure pagination merger for Open Library book pages.
 * - When `incoming.page === 1` (initial load or pull-to-refresh), replaces existing items.
 * - When `incoming.page > 1`, appends only books whose `id` is not already in `existing.items`.
 * - Computes `hasMore` by comparing unique loaded count against Open Library's `totalFound` (`numFound`).
 */
export function mergeBooksPages(
  existing: BooksPage | undefined,
  incoming: BooksPage,
): BooksPage {
  const incomingUnique = dedupeBooksById(incoming.items);
  const totalFound = Math.max(0, incoming.totalFound);

  if (!existing || incoming.page <= 1) {
    const hasMore = incomingUnique.length > 0 && incomingUnique.length < totalFound;
    return {
      items: incomingUnique,
      totalFound,
      page: 1,
      hasMore,
    };
  }

  const seenIds = new Set(existing.items.map(book => book.id));
  const newItems = incomingUnique.filter(book => !seenIds.has(book.id));
  const mergedItems = [...existing.items, ...newItems];

  const hasMore = incoming.items.length > 0 && mergedItems.length < totalFound;

  return {
    items: mergedItems,
    totalFound,
    page: incoming.page,
    hasMore,
  };
}
