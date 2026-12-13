import { Pressable } from 'react-native';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, type ThemeColors } from '@theme/tokens';
import { Icon } from './Icon';

export interface ThemeToggleButtonProps {
  testID?: string;
}

const createStyles = (colors: ThemeColors) => ({
  button: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: radii.full,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
});

export function ThemeToggleButton({ testID = 'theme-toggle-button' }: ThemeToggleButtonProps) {
  const { isDark, colors, toggleTheme } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={toggleTheme}
      hitSlop={layout.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      accessibilityState={{ checked: isDark }}
      testID={testID}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={20} color={colors.primary} />
    </Pressable>
  );
}
