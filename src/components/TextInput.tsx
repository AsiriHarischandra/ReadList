import { forwardRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  Text,
  TextInput as RNTextInput,
  View,
  type StyleProp,
  type TextInputProps as RNTextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { Icon, type FeatherIconName } from './Icon';

export type TextInputRef = ComponentRef<typeof RNTextInput>;

export interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: FeatherIconName;
  rightIcon?: FeatherIconName;
  onRightIconPress?: () => void;
  rightIconAccessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const createStyles = (colors: ThemeColors) => ({
  container: {
    width: '100%' as const,
    gap: spacing.xxs,
  },
  label: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
  },
  inputWrapper: {
    minHeight: layout.inputMinHeight,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
  },
  inputWrapperFocused: {
    borderColor: colors.borderFocused,
  },
  inputWrapperError: {
    borderColor: colors.error,
    backgroundColor: colors.errorSubtle,
  },
  inputWrapperDisabled: {
    backgroundColor: colors.surfaceMuted,
  },
  leftIcon: {
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: spacing.xs,
  },
  rightIconButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    marginRight: -spacing.sm,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: radii.md,
  },
  rightIconButtonPressed: {
    opacity: 0.65,
  },
  rightIconStatic: {
    marginLeft: spacing.xs,
  },
  errorRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.xxs,
    marginTop: spacing.xxs,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
  helperText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
});

export const TextInput = forwardRef<TextInputRef, TextInputProps>(function TextInputComponent(
  {
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    onRightIconPress,
    rightIconAccessibilityLabel,
    containerStyle,
    style,
    onFocus,
    onBlur,
    editable = true,
    ...rest
  },
  ref,
) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus: RNTextInputProps['onFocus'] = event => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur: RNTextInputProps['onBlur'] = event => {
    setIsFocused(false);
    onBlur?.(event);
  };

  const hasError = Boolean(error);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          hasError && styles.inputWrapperError,
          !editable && styles.inputWrapperDisabled,
        ]}
      >
        {leftIcon ? (
          <View style={styles.leftIcon}>
            <Icon
              name={leftIcon}
              size={18}
              color={
                hasError
                  ? colors.error
                  : isFocused
                    ? colors.primary
                    : colors.textMuted
              }
            />
          </View>
        ) : null}

        <RNTextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={colors.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          style={[styles.input, style]}
          {...rest}
        />

        {rightIcon ? (
          onRightIconPress ? (
            <Pressable
              onPress={onRightIconPress}
              hitSlop={layout.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={rightIconAccessibilityLabel ?? rightIcon}
              style={({ pressed }) => [
                styles.rightIconButton,
                pressed && styles.rightIconButtonPressed,
              ]}
            >
              <Icon name={rightIcon} size={18} color={colors.textSecondary} />
            </Pressable>
          ) : (
            <View style={styles.rightIconStatic}>
              <Icon name={rightIcon} size={18} color={colors.textMuted} />
            </View>
          )
        ) : null}
      </View>

      {hasError ? (
        <View style={styles.errorRow} accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={14} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
});

TextInput.displayName = 'TextInput';
