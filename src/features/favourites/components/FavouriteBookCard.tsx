import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, Icon } from '@components/index';
import { BookCover } from '@features/books/components/BookCover';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import type { FavouriteBook } from '../types/favourite.types';

export interface FavouriteBookCardProps {
  book: FavouriteBook;
  onPress: (bookId: string) => void;
  onRemove: (bookId: string) => void;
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
  removeButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.full,
    backgroundColor: colors.errorSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  removeButtonPressed: {
    opacity: 0.7,
  },
});

function FavouriteBookCardComponent({ book, onPress, onRemove }: FavouriteBookCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card
      onPress={() => onPress(book.id)}
      accessibilityLabel={`Open details for ${book.title} by ${book.author}`}
      testID={`favourite-card-${book.id}`}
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

        <Pressable
          onPress={() => onRemove(book.id)}
          hitSlop={layout.hitSlop}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${book.title} from favourites`}
          testID={`remove-favourite-${book.id}`}
          style={({ pressed }) => [styles.removeButton, pressed && styles.removeButtonPressed]}
        >
          <Icon name="trash-2" size={18} color={colors.error} />
        </Pressable>
      </View>
    </Card>
  );
}

export const FavouriteBookCard = memo(FavouriteBookCardComponent);
