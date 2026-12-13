import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { favouritesStorage } from '../services/favouritesStorage';
import type { FavouritesState } from '../types/favourite.types';
import {
  addFavourite,
  clearFavourites,
  removeFavourite,
  toggleFavourite,
} from './favouritesSlice';

interface StateWithFavourites {
  favourites: FavouritesState;
}

/**
 * Listener middleware keeps reducers 100% pure while automatically syncing
 * every favourite mutation to AsyncStorage for persistence across app restarts.
 */
export const favouritesListenerMiddleware = createListenerMiddleware();

favouritesListenerMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite, clearFavourites),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as StateWithFavourites;
    if (state.favourites.items.length === 0) {
      await favouritesStorage.clearFavourites();
    } else {
      await favouritesStorage.saveFavourites(state.favourites.items);
    }
  },
});
