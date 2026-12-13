import { Text, View } from 'react-native';
import { Button, Card, Icon, LoadingView } from '@components/index';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { spacing, typography, type ThemeColors } from '@theme/tokens';

export interface BooksListFooterProps {
  isLoadingMore: boolean;
  isLoadMoreError: boolean;
  errorMessage: string | null;
  hasMore: boolean;
  totalLoaded: number;
  onRetry: () => void;
}

const createStyles = (colors: ThemeColors) => ({
  footerContainer: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  errorCard: {
    borderColor: colors.error,
    backgroundColor: colors.errorSubtle,
    gap: spacing.sm,
  },
  errorHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.xs,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error,
    flex: 1,
  },
  endContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  endText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

export function BooksListFooter({
  isLoadingMore,
  isLoadMoreError,
  errorMessage,
  hasMore,
  totalLoaded,
  onRetry,
}: BooksListFooterProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  if (isLoadingMore) {
    return <LoadingView compact message="Loading more books..." testID="books-loading-more" />;
  }

  if (isLoadMoreError) {
    return (
      <View style={styles.footerContainer} testID="books-load-more-error">
        <Card style={styles.errorCard} elevated={false}>
          <View style={styles.errorHeader}>
            <Icon name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>
              {errorMessage ?? 'Failed to load more books.'}
            </Text>
          </View>
          <Button
            title="Retry Loading More"
            onPress={onRetry}
            variant="secondary"
            leftIcon="refresh-cw"
            fullWidth
            testID="books-load-more-retry"
          />
        </Card>
      </View>
    );
  }

  if (!hasMore && totalLoaded > 0) {
    return (
      <View style={styles.endContainer} testID="books-end-of-list">
        <Icon name="check-circle" size={16} color={colors.textMuted} />
        <Text style={styles.endText}>You have reached the end of the list</Text>
      </View>
    );
  }

  return null;
}
