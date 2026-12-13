import { Text } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ThemeToggleButton } from '@components/ThemeToggleButton';
import { ThemeProvider, useTheme } from '../ThemeProvider';
import { themeStorage } from '../themeStorage';

function ThemeModeProbe() {
  const { mode, colors } = useTheme();
  return (
    <>
      <Text testID="theme-mode">{mode}</Text>
      <Text testID="theme-bg">{colors.background}</Text>
      <ThemeToggleButton />
    </>
  );
}

describe('ThemeProvider & AsyncStorage persistence', () => {
  beforeEach(async () => {
    await themeStorage.clearThemeMode();
  });

  it('toggles between light and dark mode and remembers the preference across restarts', async () => {
    // First mount: starts in light mode
    const firstMount = await render(
      <ThemeProvider>
        <ThemeModeProbe />
      </ThemeProvider>,
    );

    expect(firstMount.getByTestId('theme-mode').props.children).toBe('light');
    expect(firstMount.getByTestId('icon-moon')).toBeTruthy();

    // Toggle to dark mode
    await fireEvent.press(firstMount.getByTestId('theme-toggle-button'));
    expect(firstMount.getByTestId('theme-mode').props.children).toBe('dark');
    expect(firstMount.getByTestId('icon-sun')).toBeTruthy();
    await expect(themeStorage.loadThemeMode()).resolves.toBe('dark');

    // Unmount and remount to simulate app restart
    await firstMount.unmount();

    const secondMount = await render(
      <ThemeProvider>
        <ThemeModeProbe />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(secondMount.getByTestId('theme-mode').props.children).toBe('dark');
    });
    expect(secondMount.getByTestId('icon-sun')).toBeTruthy();
  });
});
