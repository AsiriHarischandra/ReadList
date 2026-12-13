import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  BookDetails,
  BooksPage,
  OpenLibraryAuthorResponse,
  OpenLibrarySearchResponse,
  OpenLibraryWorkResponse,
  SearchBooksParams,
} from '../types/book.types';
import { mergeBooksPages } from '../utils/mergeBooksPages';
import {
  extractAuthorKeys,
  extractWorkId,
  mapSearchResponseToBooksPage,
  mapWorkResponseToBookDetails,
} from './bookMappers';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';
export const DEFAULT_BOOKS_QUERY = 'subject:fiction';
export const BOOKS_PAGE_SIZE = 20;

const SEARCH_FIELDS = 'key,title,author_name,first_publish_year,cover_i';
const MAX_AUTHOR_LOOKUPS = 3;

function normalizeQuery(query: string): string {
  const trimmed = query.trim();
  return trimmed.length > 0 ? trimmed.toLowerCase() : DEFAULT_BOOKS_QUERY;
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: OPEN_LIBRARY_BASE_URL,
    prepareHeaders: headers => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  endpoints: builder => ({
    searchBooks: builder.query<BooksPage, SearchBooksParams>({
      query: ({ query, page = 1, limit = BOOKS_PAGE_SIZE }) => ({
        url: '/search.json',
        params: {
          q: query.trim() || DEFAULT_BOOKS_QUERY,
          page,
          limit,
          fields: SEARCH_FIELDS,
        },
      }),
      transformResponse: (response: OpenLibrarySearchResponse, _meta, arg) =>
        mapSearchResponseToBooksPage(response, arg.page ?? 1, arg.limit ?? BOOKS_PAGE_SIZE),

      // Key the cache by normalized query + limit (omitting `page`) so all pages accumulate
      // into one cache entry per search term.
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const normalizedQuery = normalizeQuery(queryArgs.query);
        const limit = queryArgs.limit ?? BOOKS_PAGE_SIZE;
        return `${endpointName}(${normalizedQuery}:${limit})`;
      },

      // Merge incoming page into the existing cache entry (deduping by book.id, or replacing on page 1).
      merge: (currentCache, incomingData) => {
        const merged = mergeBooksPages(currentCache, incomingData);
        currentCache.items = merged.items;
        currentCache.totalFound = merged.totalFound;
        currentCache.page = merged.page;
        currentCache.hasMore = merged.hasMore;
      },

      // Trigger a network request whenever page or query changes for the same cache key.
      forceRefetch: ({ currentArg, previousArg }) => {
        if (!currentArg || !previousArg) {
          return true;
        }
        return (
          currentArg.page !== previousArg.page ||
          normalizeQuery(currentArg.query) !== normalizeQuery(previousArg.query)
        );
      },
    }),

    getBookDetails: builder.query<BookDetails, string>({
      async queryFn(rawId, _queryApi, _extraOptions, fetchWithBQ) {
        const cleanId = extractWorkId(rawId);
        const workResult = await fetchWithBQ(`/works/${encodeURIComponent(cleanId)}.json`);

        if (workResult.error) {
          return { error: workResult.error };
        }

        const work = workResult.data as OpenLibraryWorkResponse;
        const authorKeys = extractAuthorKeys(work).slice(0, MAX_AUTHOR_LOOKUPS);

        let authorNames: string[] = [];
        if (authorKeys.length > 0) {
          const authorResults = await Promise.all(
            authorKeys.map(authorKey => fetchWithBQ(`${authorKey}.json`)),
          );
          authorNames = authorResults
            .map(result => (result.data as OpenLibraryAuthorResponse | undefined)?.name)
            .filter((name): name is string => Boolean(name && name.trim().length > 0));
        }

        return {
          data: mapWorkResponseToBookDetails(work, authorNames),
        };
      },
    }),
  }),
});

export const { useSearchBooksQuery, useGetBookDetailsQuery } = booksApi;
