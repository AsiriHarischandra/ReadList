import { memo } from 'react';
import { Text, View } from 'react-native';
import { Card, Icon } from '@components/index';
import { FavouriteToggleButton } from '@features/favourites/components/FavouriteToggleButton';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import type { Book } from '../types/book.types';
import { BookCover } from './BookCover';

export interface BookCardProps {
  book: Book;
  onPress: (bookId: string) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (book: Book) => void;
}

const createStyles = (colors: ThemeColors) => ({
  card: {
    padding: spacing.sm,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sm,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.xxs,
  },
  author: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  yearBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    alignSelf: 'flex-start' as const,
    gap: spacing.xxs,
    backgroundColor: colors.primarySubtle,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
  },
  yearText: {
    ...typography.caption,
    color: colors.primary,
  },
  chevron: {
    paddingLeft: spacing.xxs,
  },
});

function BookCardComponent({
  book,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: BookCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card
      onPress={() => onPress(book.id)}
      accessibilityLabel={`${book.title} by ${book.author}`}
      testID={`book-card-${book.id}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <BookCover uri={book.coverUrl} size="list" accessibilityLabel={`${book.title} cover`} />

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {book.title}
          </Text>

          <View style={styles.metaRow}>
            <Icon name="user" size={14} color={colors.textMuted} />
            <Text style={styles.author} numberOfLines={1}>
              {book.author}
            </Text>
          </View>

          {book.firstPublishYear !== null ? (
            <View style={styles.yearBadge}>
              <Icon name="calendar" size={12} color={colors.primary} />
              <Text style={styles.yearText}>{book.firstPublishYear}</Text>
            </View>
          ) : null}
        </View>

        {onToggleFavourite ? (
          <FavouriteToggleButton
            isFavourite={isFavourite}
            onPress={() => onToggleFavourite(book)}
            bookTitle={book.title}
            testID={`book-favourite-toggle-${book.id}`}
          />
        ) : (
          <View style={styles.chevron}>
            <Icon name="chevron-right" size={18} color={colors.textMuted} />
          </View>
        )}
      </View>
    </Card>
  );
}

export const BookCard = memo(BookCardComponent);
