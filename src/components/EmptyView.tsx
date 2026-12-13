import { Text, useWindowDimensions, View } from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { Button } from './Button';
import { Icon, type FeatherIconName } from './Icon';

export interface EmptyViewProps {
  title: string;
  message?: string;
  icon?: FeatherIconName;
  actionLabel?: string;
  onAction?: () => void;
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
    backgroundColor: colors.primarySubtle,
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

export function EmptyView({
  title,
  message,
  icon = 'book-open',
  actionLabel,
  onAction,
  testID = 'empty-view',
}: EmptyViewProps) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isWide = width >= layout.tabletBreakpoint;

  return (
    <View testID={testID} style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <View style={styles.iconCircle}>
          <Icon name={icon} size={28} color={colors.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {actionLabel && onAction ? (
          <View style={styles.action}>
            <Button
              title={actionLabel}
              onPress={onAction}
              variant="secondary"
              testID="empty-action-button"
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
