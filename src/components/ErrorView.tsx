import { Text, useWindowDimensions, View } from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { Button } from './Button';
import { Icon, type FeatherIconName } from './Icon';

export interface ErrorViewProps {
  title?: string;
  message?: string;
  icon?: FeatherIconName;
  onRetry?: () => void;
  retryLabel?: string;
  testID?: string;
}

const createStyles = (colors: ThemeColors) => ({
  container: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: spacing.xl,
  },
  content: {
    width: '100%' as const,
    maxWidth: layout.maxContentWidth,
    alignItems: 'center' as const,
  },
  contentWide: {
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    backgroundColor: colors.errorSubtle,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center' as const,
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center' as const,
  },
  action: {
    marginTop: spacing.lg,
  },
});

export function ErrorView({
  title = 'Something went wrong',
  message = 'Please check your connection and try again.',
  icon = 'alert-triangle',
  onRetry,
  retryLabel = 'Try Again',
  testID = 'error-view',
}: ErrorViewProps) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isWide = width >= layout.tabletBreakpoint;

  return (
    <View testID={testID} accessibilityRole="alert" style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <View style={styles.iconCircle}>
          <Icon name={icon} size={28} color={colors.error} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {onRetry ? (
          <View style={styles.action}>
            <Button
              title={retryLabel}
              onPress={onRetry}
              leftIcon="refresh-cw"
              variant="primary"
              testID="error-retry-button"
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
