import { type ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, shadows, spacing, type ThemeColors } from '@theme/tokens';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const createStyles = (colors: ThemeColors) => ({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%' as const,
  },
  pressable: {
    minHeight: layout.minTouchTarget,
  },
  padded: {
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});

export function Card({
  children,
  onPress,
  padded = true,
  elevated = true,
  style,
  accessibilityLabel,
  testID,
}: CardProps) {
  const styles = useThemedStyles(createStyles);

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={({ pressed }) => [
          styles.base,
          styles.pressable,
          padded && styles.padded,
          elevated && shadows.card,
          pressed && styles.pressed,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      style={[styles.base, padded && styles.padded, elevated && shadows.card, style]}
    >
      {children}
    </View>
  );
}
