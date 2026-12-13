import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Appearance,
  StyleSheet,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { themeStorage } from './themeStorage';
import {
  getTheme,
  lightTheme,
  type Theme,
  type ThemeColors,
  type ThemeMode,
} from './tokens';

export interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  theme: Theme;
  colors: ThemeColors;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const defaultContextValue: ThemeContextValue = {
  mode: 'light',
  isDark: false,
  theme: lightTheme,
  colors: lightTheme.colors,
  setThemeMode: () => {},
  toggleTheme: () => {},
};

const ThemeContext = createContext<ThemeContextValue>(defaultContextValue);

function getSystemThemeMode(): ThemeMode {
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getSystemThemeMode);
  const hasUserUpdatedRef = useRef(false);

  useEffect(() => {
    let isCancelled = false;

    const hydrateTheme = async () => {
      const stored = await themeStorage.loadThemeMode();
      if (!isCancelled && !hasUserUpdatedRef.current && stored) {
        setMode(stored);
      }
    };

    void hydrateTheme();

    return () => {
      isCancelled = true;
    };
  }, []);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    hasUserUpdatedRef.current = true;
    setMode(nextMode);
    void themeStorage.saveThemeMode(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    hasUserUpdatedRef.current = true;
    setMode(prev => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      void themeStorage.saveThemeMode(next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const activeTheme = getTheme(mode);
    return {
      mode,
      isDark: mode === 'dark',
      theme: activeTheme,
      colors: activeTheme.colors,
      setThemeMode,
      toggleTheme,
    };
  }, [mode, setThemeMode, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Creates memoized StyleSheets derived from the active theme's color palette.
 * Recomputes only when the user switches between light and dark mode.
 */
export function useThemedStyles<T extends NamedStyles<T>>(
  factory: (colors: ThemeColors) => T,
): T {
  const { colors } = useTheme();
  return useMemo(() => StyleSheet.create(factory(colors)), [colors, factory]);
}
