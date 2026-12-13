import { ActivityIndicator, Text, View } from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { spacing, typography, type ThemeColors } from '@theme/tokens';

export interface LoadingViewProps {
  message?: string;
  compact?: boolean;
  testID?: string;
}

const createStyles = (colors: ThemeColors) => ({
  container: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.sm,
  },
  full: {
    flex: 1,
    padding: spacing.xl,
  },
  compact: {
    flexDirection: 'row' as const,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center' as const,
  },
});

export function LoadingView({
  message = 'Loading...',
  compact = false,
  testID = 'loading-view',
}: LoadingViewProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      style={[styles.container, compact ? styles.compact : styles.full]}
    >
      <ActivityIndicator size={compact ? 'small' : 'large'} color={colors.primary} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}
