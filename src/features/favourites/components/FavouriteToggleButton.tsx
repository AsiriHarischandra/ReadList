import { Pressable, Text } from 'react-native';
import { Icon } from '@components/index';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';

export interface FavouriteToggleButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  variant?: 'icon' | 'button';
  bookTitle?: string;
  testID?: string;
}

const createStyles = (colors: ThemeColors) => ({
  iconButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.full,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 1,
  },
  iconButtonActive: {
    backgroundColor: colors.errorSubtle,
    borderColor: colors.favourite,
  },
  iconButtonInactive: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
  },
  fullButton: {
    minHeight: layout.buttonMinHeight,
    minWidth: layout.minTouchTarget,
    width: '100%' as const,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.xs,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1.5,
  },
  fullButtonActive: {
    backgroundColor: colors.favourite,
    borderColor: colors.favourite,
  },
  fullButtonInactive: {
    backgroundColor: colors.surface,
    borderColor: colors.favourite,
  },
  buttonLabel: {
    ...typography.button,
  },
  buttonLabelActive: {
    color: colors.textOnAccent,
  },
  buttonLabelInactive: {
    color: colors.favourite,
  },
  pressed: {
    opacity: 0.78,
  },
});

export function FavouriteToggleButton({
  isFavourite,
  onPress,
  variant = 'icon',
  bookTitle,
  testID,
}: FavouriteToggleButtonProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const actionText = isFavourite ? 'Remove from favourites' : 'Add to favourites';
  const accessibilityLabel = bookTitle ? `${actionText}: ${bookTitle}` : actionText;

  if (variant === 'button') {
    return (
      <Pressable
        onPress={onPress}
        hitSlop={layout.hitSlop}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: isFavourite }}
        testID={testID}
        style={({ pressed }) => [
          styles.fullButton,
          isFavourite ? styles.fullButtonActive : styles.fullButtonInactive,
          pressed && styles.pressed,
        ]}
      >
        <Icon
          name="heart"
          size={18}
          color={isFavourite ? colors.textOnAccent : colors.favourite}
        />
        <Text
          style={[
            styles.buttonLabel,
            isFavourite ? styles.buttonLabelActive : styles.buttonLabelInactive,
          ]}
        >
          {isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      hitSlop={layout.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isFavourite }}
      testID={testID}
      style={({ pressed }) => [
        styles.iconButton,
        isFavourite ? styles.iconButtonActive : styles.iconButtonInactive,
        pressed && styles.pressed,
      ]}
    >
      <Icon
        name="heart"
        size={18}
        color={isFavourite ? colors.favourite : colors.textMuted}
      />
    </Pressable>
  );
}
