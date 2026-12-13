/** Raw item returned by Open Library GET /search.json */
export interface OpenLibrarySearchDoc {
  key: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
}

/** Raw response returned by Open Library GET /search.json */
export interface OpenLibrarySearchResponse {
  numFound: number;
  start: number;
  docs: OpenLibrarySearchDoc[];
}

/** Open Library work descriptions can be either a plain string or a typed text object */
export type OpenLibraryTextField =
  | string
  | {
      type?: string;
      value?: string;
    };

export interface OpenLibraryWorkAuthorRef {
  author?: {
    key?: string;
  };
}

/** Raw response returned by Open Library GET /works/<id>.json */
export interface OpenLibraryWorkResponse {
  key: string;
  title?: string;
  description?: OpenLibraryTextField;
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: OpenLibraryWorkAuthorRef[];
}

/** Raw response returned by Open Library GET /authors/<id>.json */
export interface OpenLibraryAuthorResponse {
  key: string;
  name?: string;
}

/** Clean app-domain Book model used across lists, cards, and favourites */
export interface Book {
  /** Stripped work ID, e.g. "OL45883W" (never "/works/OL45883W") */
  id: string;
  title: string;
  author: string;
  authors: string[];
  firstPublishYear: number | null;
  coverId: number | null;
  coverUrl: string | null;
}

/** Paginated list response returned by the searchBooks RTK Query endpoint */
export interface BooksPage {
  items: Book[];
  totalFound: number;
  page: number;
  hasMore: boolean;
}

/** Clean app-domain BookDetails model returned by GET /works/<id>.json + author lookups */
export interface BookDetails {
  id: string;
  title: string;
  author: string;
  authors: string[];
  description: string | null;
  coverId: number | null;
  coverUrl: string | null;
  subjects: string[];
  firstPublishDate: string | null;
}

export interface SearchBooksParams {
  query: string;
  page?: number;
  limit?: number;
}
