import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';
import { EmptyView } from '@components/index';
import { useAppNavigation } from '@navigation/hooks';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { useThemedStyles } from '@theme/ThemeProvider';
import { layout, spacing, typography, type ThemeColors } from '@theme/tokens';
import { FavouriteBookCard } from '../components/FavouriteBookCard';
import { removeFavourite, selectFavourites } from '../store/favouritesSlice';
import type { FavouriteBook } from '../types/favourite.types';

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
  headerMeta: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  countText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
});

export function FavouritesScreen() {
  const navigation = useAppNavigation();
  const dispatch = useAppDispatch();
  const styles = useThemedStyles(createStyles);
  const favourites = useAppSelector(selectFavourites);

  const handleOpenDetails = useCallback(
    (bookId: string) => {
      navigation.navigate('HomeTab', {
        screen: 'Details',
        params: { id: bookId },
      });
    },
    [navigation],
  );

  const handleRemove = useCallback(
    (bookId: string) => {
      dispatch(removeFavourite(bookId));
    },
    [dispatch],
  );

  const handleBrowseBooks = useCallback(() => {
    navigation.navigate('HomeTab', { screen: 'HomeList' });
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<FavouriteBook>) => (
      <FavouriteBookCard book={item} onPress={handleOpenDetails} onRemove={handleRemove} />
    ),
    [handleOpenDetails, handleRemove],
  );

  const keyExtractor = useCallback((item: FavouriteBook) => item.id, []);

  if (favourites.length === 0) {
    return (
      <View style={styles.screen}>
        <EmptyView
          icon="heart"
          title="Your Reading List is Empty"
          message="Tap the heart icon on any book in Home or Book Details to save it here."
          actionLabel="Discover Books"
          onAction={handleBrowseBooks}
        />
      </View>
    );
  }

  const countLabel =
    favourites.length === 1 ? '1 saved book' : `${favourites.length} saved books`;

  return (
    <View style={styles.screen}>
      <View style={styles.contentWrapper}>
        <View style={styles.headerMeta}>
          <Text style={styles.countText}>{countLabel}</Text>
        </View>

        <FlatList
          data={favourites}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          testID="favourites-flatlist"
        />
      </View>
    </View>
  );
}
