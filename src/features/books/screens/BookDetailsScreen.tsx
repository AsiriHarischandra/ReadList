import { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Card, ErrorView, Icon, LoadingView } from '@components/index';
import { FavouriteToggleButton } from '@features/favourites/components/FavouriteToggleButton';
import {
  selectIsFavourite,
  toggleFavourite,
} from '@features/favourites/store/favouritesSlice';
import { useTypedRoute } from '@navigation/hooks';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { extractApiErrorMessage } from '@utils/apiError';
import { useGetBookDetailsQuery } from '../api/booksApi';
import { BookCover } from '../components/BookCover';

function parseYearFromDate(dateStr: string | null): number | null {
  if (!dateStr) {
    return null;
  }
  const match = dateStr.match(/\b(\d{4})\b/);
  if (!match) {
    return null;
  }
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

const createStyles = (colors: ThemeColors) => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  contentWrapper: {
    width: '100%' as const,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center' as const,
    gap: spacing.md,
  },
  heroSection: {
    alignItems: 'center' as const,
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center' as const,
    marginTop: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.xs,
  },
  author: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center' as const,
  },
  publishBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.xs,
    backgroundColor: colors.primarySubtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.full,
  },
  publishText: {
    ...typography.caption,
    color: colors.primary,
  },
  sectionCard: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  subjectsWrap: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.xs,
  },
  subjectChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.full,
  },
  subjectText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

export function BookDetailsScreen() {
  const { params } = useTypedRoute<'Details'>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const { data: book, isLoading, isError, error, refetch } = useGetBookDetailsQuery(params.id);
  const isFavourite = useAppSelector(state => selectIsFavourite(state, params.id));

  const handleToggleFavourite = useCallback(() => {
    if (!book) {
      return;
    }
    dispatch(
      toggleFavourite({
        id: book.id,
        title: book.title,
        author: book.author,
        firstPublishYear: parseYearFromDate(book.firstPublishDate),
        coverUrl: book.coverUrl,
      }),
    );
  }, [book, dispatch]);

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingView message="Loading book details..." />
      </View>
    );
  }

  if (isError || !book) {
    return (
      <View style={styles.screen}>
        <ErrorView
          title="Could not load book details"
          message={extractApiErrorMessage(
            error,
            'Unable to fetch this book from Open Library. Please try again.',
          )}
          onRetry={refetch}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.contentWrapper}>
        <View style={styles.heroSection}>
          <BookCover uri={book.coverUrl} size="detail" accessibilityLabel={`${book.title} cover`} />
          <Text style={styles.title}>{book.title}</Text>

          <View style={styles.metaRow}>
            <Icon name="user" size={16} color={colors.textSecondary} />
            <Text style={styles.author}>{book.author}</Text>
          </View>

          {book.firstPublishDate ? (
            <View style={styles.publishBadge}>
              <Icon name="calendar" size={14} color={colors.primary} />
              <Text style={styles.publishText}>First published {book.firstPublishDate}</Text>
            </View>
          ) : null}
        </View>

        <FavouriteToggleButton
          variant="button"
          isFavourite={isFavourite}
          onPress={handleToggleFavourite}
          bookTitle={book.title}
          testID="details-favourite-toggle"
        />

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About this book</Text>
          <Text style={styles.description}>
            {book.description ?? 'No description is available for this title on Open Library.'}
          </Text>
        </Card>

        {book.subjects.length > 0 ? (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Subjects</Text>
            <View style={styles.subjectsWrap}>
              {book.subjects.map(subject => (
                <View key={subject} style={styles.subjectChip}>
                  <Text style={styles.subjectText}>{subject}</Text>
                </View>
              ))}
            </View>
          </Card>
        ) : null}
      </View>
    </ScrollView>
  );
}
