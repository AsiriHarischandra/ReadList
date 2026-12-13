import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from './tokens';

const THEME_MODE_KEY = '@readlist/theme_mode_v1';

/**
 * AsyncStorage persistence for the user's light/dark theme preference.
 * Keeps the same storage service interface as the previous MMKV implementation.
 */
export const themeStorage = {
  async loadThemeMode(): Promise<ThemeMode | null> {
    try {
      const value = await AsyncStorage.getItem(THEME_MODE_KEY);
      if (value === 'light' || value === 'dark') {
        return value;
      }
      return null;
    } catch {
      return null;
    }
  },

  async saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_MODE_KEY, mode);
    } catch {
      // Ignore storage write errors so toggling theme never crashes UI
    }
  },

  async clearThemeMode(): Promise<void> {
    try {
      await AsyncStorage.removeItem(THEME_MODE_KEY);
    } catch {
      // Ignore storage clear errors
    }
  },
};
