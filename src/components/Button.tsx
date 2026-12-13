import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { Icon, type FeatherIconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: FeatherIconName;
  rightIcon?: FeatherIconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

function getIconColor(variant: ButtonVariant, colors: ThemeColors): string {
  switch (variant) {
    case 'primary':
      return colors.textInverse;
    case 'danger':
      return colors.textOnAccent;
    case 'secondary':
    case 'outline':
    case 'ghost':
      return colors.primary;
  }
}

const createStyles = (colors: ThemeColors) => ({
  base: {
    minHeight: layout.buttonMinHeight,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    alignSelf: 'flex-start' as const,
  },
  fullWidth: {
    alignSelf: 'stretch' as const,
    width: '100%' as const,
  },
  content: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.xs,
  },
  label: {
    ...typography.button,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  primaryLabel: {
    color: colors.textInverse,
  },
  secondary: {
    backgroundColor: colors.primarySubtle,
  },
  secondaryPressed: {
    opacity: 0.8,
  },
  secondaryLabel: {
    color: colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  outlinePressed: {
    backgroundColor: colors.primarySubtle,
  },
  outlineLabel: {
    color: colors.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
  },
  ghostPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  ghostLabel: {
    color: colors.primary,
  },
  danger: {
    backgroundColor: colors.error,
  },
  dangerPressed: {
    backgroundColor: colors.errorPressed,
  },
  dangerLabel: {
    color: colors.textOnAccent,
  },
  disabled: {
    backgroundColor: colors.disabledBackground,
    borderColor: colors.disabledBackground,
  },
  disabledLabel: {
    color: colors.disabledText,
  },
});

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const isDisabled = disabled || loading;
  const contentColor = isDisabled ? colors.disabledText : getIconColor(variant, colors);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={layout.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles[`${variant}Pressed`],
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={contentColor} testID="button-loading" />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <Icon name={leftIcon} size={18} color={contentColor} /> : null}
          <Text
            style={[
              styles.label,
              styles[`${variant}Label`],
              isDisabled && styles.disabledLabel,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {rightIcon ? <Icon name={rightIcon} size={18} color={contentColor} /> : null}
        </View>
      )}
    </Pressable>
  );
}
