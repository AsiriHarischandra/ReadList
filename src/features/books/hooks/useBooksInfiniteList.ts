import { useCallback, useEffect, useRef, useState } from 'react';
import { extractApiErrorMessage } from '@utils/apiError';
import {
  BOOKS_PAGE_SIZE,
  DEFAULT_BOOKS_QUERY,
  useSearchBooksQuery,
} from '../api/booksApi';
import type { Book } from '../types/book.types';

export interface UseBooksInfiniteListResult {
  books: Book[];
  totalFound: number;
  page: number;
  hasMore: boolean;
  activeQuery: string;
  isCustomSearch: boolean;
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isInitialError: boolean;
  isLoadMoreError: boolean;
  errorMessage: string | null;
  loadMore: () => void;
  refresh: () => Promise<void>;
  retryInitial: () => void;
  retryLoadMore: () => void;
  submitQuery: (nextQuery: string) => void;
  resetQuery: () => void;
}

export function useBooksInfiniteList(
  initialQuery: string = DEFAULT_BOOKS_QUERY,
): UseBooksInfiniteListResult {
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Synchronous ref guard prevents FlatList onEndReached from double-firing before state commits
  const isAdvancingPageRef = useRef(false);
  // Tracks pull-to-refresh when resetting from page > 1 back to page 1
  const pendingPageResetRefreshRef = useRef(false);
  const hasSeenRefreshFetchRef = useRef(false);

  const { data, isLoading, isFetching, isError, error, refetch } = useSearchBooksQuery({
    query: activeQuery,
    page,
    limit: BOOKS_PAGE_SIZE,
  });

  const books = data?.items ?? [];
  const totalFound = data?.totalFound ?? 0;
  const hasMore = Boolean(data?.hasMore) && books.length < totalFound;

  useEffect(() => {
    if (!isFetching) {
      isAdvancingPageRef.current = false;
    }

    if (pendingPageResetRefreshRef.current) {
      if (isFetching) {
        hasSeenRefreshFetchRef.current = true;
      } else if (hasSeenRefreshFetchRef.current) {
        pendingPageResetRefreshRef.current = false;
        hasSeenRefreshFetchRef.current = false;
        setIsRefreshing(false);
      }
    }
  }, [isFetching]);

  const isInitialLoading = isLoading || (isFetching && books.length === 0 && !isRefreshing);
  const isInitialError = isError && books.length === 0;
  const isLoadMoreError = isError && books.length > 0 && page > 1;
  const isLoadingMore = isFetching && books.length > 0 && !isRefreshing && page > 1;

  const errorMessage = isError
    ? extractApiErrorMessage(error, 'Unable to reach Open Library. Please try again.')
    : null;

  const loadMore = useCallback(() => {
    if (
      isAdvancingPageRef.current ||
      isLoading ||
      isFetching ||
      isRefreshing ||
      isLoadMoreError ||
      !hasMore
    ) {
      return;
    }

    isAdvancingPageRef.current = true;
    setPage(prev => prev + 1);
  }, [hasMore, isFetching, isLoadMoreError, isLoading, isRefreshing]);

  const refresh = useCallback(async () => {
    if (isRefreshing) {
      return;
    }

    isAdvancingPageRef.current = false;
    setIsRefreshing(true);

    if (page === 1) {
      try {
        await refetch();
      } finally {
        setIsRefreshing(false);
      }
    } else {
      pendingPageResetRefreshRef.current = true;
      hasSeenRefreshFetchRef.current = false;
      setPage(1);
    }
  }, [isRefreshing, page, refetch]);

  const retryInitial = useCallback(() => {
    refetch();
  }, [refetch]);

  const retryLoadMore = useCallback(() => {
    if (isFetching) {
      return;
    }
    refetch();
  }, [isFetching, refetch]);

  const submitQuery = useCallback((nextQuery: string) => {
    const trimmed = nextQuery.trim();
    const resolved = trimmed.length > 0 ? trimmed : DEFAULT_BOOKS_QUERY;
    isAdvancingPageRef.current = false;
    pendingPageResetRefreshRef.current = false;
    hasSeenRefreshFetchRef.current = false;
    setIsRefreshing(false);
    setPage(1);
    setActiveQuery(resolved);
  }, []);

  const resetQuery = useCallback(() => {
    submitQuery(DEFAULT_BOOKS_QUERY);
  }, [submitQuery]);

  return {
    books,
    totalFound,
    page,
    hasMore,
    activeQuery,
    isCustomSearch: activeQuery !== DEFAULT_BOOKS_QUERY,
    isInitialLoading,
    isLoadingMore,
    isRefreshing,
    isInitialError,
    isLoadMoreError,
    errorMessage,
    loadMore,
    refresh,
    retryInitial,
    retryLoadMore,
    submitQuery,
    resetQuery,
  };
}
