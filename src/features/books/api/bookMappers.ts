import type {
  Book,
  BookDetails,
  BooksPage,
  OpenLibrarySearchDoc,
  OpenLibrarySearchResponse,
  OpenLibraryTextField,
  OpenLibraryWorkResponse,
} from '../types/book.types';

export const OPEN_LIBRARY_COVERS_BASE_URL = 'https://covers.openlibrary.org/b/id';

/**
 * Strips the "/works/" prefix (and surrounding slashes/whitespace) from an Open Library key.
 * Example: "/works/OL45883W" -> "OL45883W"
 */
export function extractWorkId(rawKey: string): string {
  return rawKey
    .trim()
    .replace(/^\/?works\//i, '')
    .replace(/^\/+|\/+$/g, '');
}

/**
 * Builds an Open Library cover URL. Filters out missing or negative sentinel cover IDs (-1).
 */
export function getCoverImageUrl(
  coverId?: number | null,
  size: 'S' | 'M' | 'L' = 'M',
): string | null {
  if (typeof coverId !== 'number' || !Number.isFinite(coverId) || coverId <= 0) {
    return null;
  }
  return `${OPEN_LIBRARY_COVERS_BASE_URL}/${coverId}-${size}.jpg`;
}

/**
 * Normalizes Open Library's polymorphic text field (string | { value: string }).
 */
export function extractTextField(field?: OpenLibraryTextField): string | null {
  if (!field) {
    return null;
  }
  const raw = typeof field === 'string' ? field : field.value;
  const trimmed = raw?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

export function mapSearchDocToBook(doc: OpenLibrarySearchDoc): Book {
  const id = extractWorkId(doc.key);
  const authors = (doc.author_name ?? []).map(name => name.trim()).filter(Boolean);
  const coverId =
    typeof doc.cover_i === 'number' && Number.isFinite(doc.cover_i) && doc.cover_i > 0
      ? doc.cover_i
      : null;

  return {
    id,
    title: doc.title?.trim() || 'Untitled Book',
    author: authors.length > 0 ? authors.join(', ') : 'Unknown Author',
    authors,
    firstPublishYear:
      typeof doc.first_publish_year === 'number' && Number.isFinite(doc.first_publish_year)
        ? doc.first_publish_year
        : null,
    coverId,
    coverUrl: getCoverImageUrl(coverId, 'M'),
  };
}

export function mapSearchResponseToBooksPage(
  response: OpenLibrarySearchResponse,
  page: number,
  limit: number,
): BooksPage {
  const seenIds = new Set<string>();
  const items: Book[] = [];

  for (const doc of response.docs ?? []) {
    if (!doc.key) {
      continue;
    }
    const book = mapSearchDocToBook(doc);
    if (!book.id || seenIds.has(book.id)) {
      continue;
    }
    seenIds.add(book.id);
    items.push(book);
  }

  const totalFound = typeof response.numFound === 'number' ? response.numFound : items.length;
  const hasMore = page * limit < totalFound && items.length > 0;

  return {
    items,
    totalFound,
    page,
    hasMore,
  };
}

export function extractAuthorKeys(work: OpenLibraryWorkResponse): string[] {
  return (work.authors ?? [])
    .map(entry => entry.author?.key?.trim())
    .filter((key): key is string => Boolean(key && key.startsWith('/authors/')));
}

export function mapWorkResponseToBookDetails(
  work: OpenLibraryWorkResponse,
  authorNames: string[],
): BookDetails {
  const id = extractWorkId(work.key);
  const validCoverId = (work.covers ?? []).find(
    coverId => typeof coverId === 'number' && Number.isFinite(coverId) && coverId > 0,
  );
  const coverId = validCoverId ?? null;
  const cleanedAuthors = authorNames.map(name => name.trim()).filter(Boolean);
  const subjects = (work.subjects ?? [])
    .map(subject => subject.trim())
    .filter(Boolean)
    .slice(0, 8);

  return {
    id,
    title: work.title?.trim() || 'Untitled Book',
    authors: cleanedAuthors,
    author: cleanedAuthors.length > 0 ? cleanedAuthors.join(', ') : 'Unknown Author',
    description: extractTextField(work.description),
    coverId,
    coverUrl: getCoverImageUrl(coverId, 'M'),
    subjects,
    firstPublishDate: work.first_publish_date?.trim() || null,
  };
}
