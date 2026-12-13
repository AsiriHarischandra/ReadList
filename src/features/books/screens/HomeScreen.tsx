import { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { EmptyView, ErrorView, LoadingView, TextInput } from '@components/index';
import {
  selectFavouriteIdsMap,
  toggleFavourite,
} from '@features/favourites/store/favouritesSlice';
import { useAppNavigation } from '@navigation/hooks';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, spacing, typography, type ThemeColors } from '@theme/tokens';
import { BookCard } from '../components/BookCard';
import { BooksListFooter } from '../components/BooksListFooter';
import { useBooksInfiniteList } from '../hooks/useBooksInfiniteList';
import type { Book } from '../types/book.types';

const staticStyles = StyleSheet.create({
  separator: {
    height: spacing.sm,
  },
});

function ItemSeparator() {
  return <View style={staticStyles.separator} />;
}

const createStyles = (colors: ThemeColors) => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentWrapper: {
    flex: 1,
    width: '100%' as const,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center' as const,
  },
  searchSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  resultsMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
});

export function HomeScreen() {
  const navigation = useAppNavigation();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const favouriteIdsMap = useAppSelector(selectFavouriteIdsMap);
  const [searchInput, setSearchInput] = useState('');

  const {
    books,
    totalFound,
    hasMore,
    activeQuery,
    isCustomSearch,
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
  } = useBooksInfiniteList();

  const handleSubmitSearch = useCallback(() => {
    submitQuery(searchInput);
  }, [searchInput, submitQuery]);

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    resetQuery();
  }, [resetQuery]);

  const handleBookPress = useCallback(
    (bookId: string) => {
      navigation.navigate('Details', { id: bookId });
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (book: Book) => {
      dispatch(
        toggleFavourite({
          id: book.id,
          title: book.title,
          author: book.author,
          firstPublishYear: book.firstPublishYear,
          coverUrl: book.coverUrl,
        }),
      );
    },
    [dispatch],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Book>) => (
      <BookCard
        book={item}
        onPress={handleBookPress}
        isFavourite={Boolean(favouriteIdsMap[item.id])}
        onToggleFavourite={handleToggleFavourite}
      />
    ),
    [favouriteIdsMap, handleBookPress, handleToggleFavourite],
  );

  const keyExtractor = useCallback((item: Book) => item.id, []);

  const renderBody = () => {
    if (isInitialLoading) {
      return <LoadingView message="Discovering books..." />;
    }

    if (isInitialError) {
      return (
        <ErrorView
          title="Could not load books"
          message={errorMessage ?? 'Unable to reach Open Library. Please try again.'}
          onRetry={retryInitial}
        />
      );
    }

    if (books.length === 0) {
      return (
        <EmptyView
          icon="book-open"
          title="No books found"
          message={`We couldn't find any books matching "${activeQuery}".`}
          actionLabel="Browse Fiction"
          onAction={handleClearSearch}
        />
      );
    }

    return (
      <FlatList
        data={books}
        extraData={favouriteIdsMap}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={ItemSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          <BooksListFooter
            isLoadingMore={isLoadingMore}
            isLoadMoreError={isLoadMoreError}
            errorMessage={errorMessage}
            hasMore={hasMore}
            totalLoaded={books.length}
            onRetry={retryLoadMore}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        testID="books-flatlist"
      />
    );
  };

  const countSuffix =
    books.length > 0 && totalFound > 0
      ? ` · ${books.length} of ${totalFound.toLocaleString()}`
      : '';

  return (
    <View style={styles.screen}>
      <View style={styles.contentWrapper}>
        <View style={styles.searchSection}>
          <TextInput
            placeholder="Search books, authors, or subjects..."
            leftIcon="search"
            rightIcon={searchInput.length > 0 ? 'x' : undefined}
            onRightIconPress={searchInput.length > 0 ? handleClearSearch : undefined}
            rightIconAccessibilityLabel="Clear search"
            returnKeyType="search"
            value={searchInput}
            onChangeText={setSearchInput}
            onSubmitEditing={handleSubmitSearch}
            testID="books-search-input"
          />
          <Text style={styles.resultsMeta}>
            {isCustomSearch
              ? `Results for "${activeQuery}"${countSuffix}`
              : `Featured Fiction${countSuffix}`}
          </Text>
        </View>

        <View style={styles.listContainer}>{renderBody()}</View>
      </View>
    </View>
  );
}
