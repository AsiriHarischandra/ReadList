import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavouriteBook } from '../types/favourite.types';

const FAVOURITES_KEY = '@readlist/saved_books_v1';

function isValidFavouriteBook(value: unknown): value is FavouriteBook {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    typeof candidate.author === 'string' &&
    (typeof candidate.firstPublishYear === 'number' || candidate.firstPublishYear === null) &&
    (typeof candidate.coverUrl === 'string' || candidate.coverUrl === null) &&
    typeof candidate.addedAt === 'number'
  );
}

/**
 * Isolated AsyncStorage persistence service for non-sensitive reading-list favourites.
 * Keeps the same storage service interface as the previous MMKV implementation.
 */
export const favouritesStorage = {
  async loadFavourites(): Promise<FavouriteBook[]> {
    try {
      const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(isValidFavouriteBook);
    } catch {
      return [];
    }
  },

  async saveFavourites(items: FavouriteBook[]): Promise<void> {
    try {
      await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors so UI interaction never crashes
    }
  },

  async clearFavourites(): Promise<void> {
    try {
      await AsyncStorage.removeItem(FAVOURITES_KEY);
    } catch {
      // Ignore storage clear errors
    }
  },
};
