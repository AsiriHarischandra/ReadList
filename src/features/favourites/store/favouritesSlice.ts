import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { RootState } from '@store/index';
import { favouritesStorage } from '../services/favouritesStorage';
import type {
  FavouriteBook,
  FavouriteBookInput,
  FavouritesState,
} from '../types/favourite.types';

const initialState: FavouritesState = {
  items: [],
};

export const hydrateFavourites = createAsyncThunk<FavouriteBook[]>(
  'favourites/hydrate',
  async () => favouritesStorage.loadFavourites(),
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<FavouriteBookInput>) {
      const exists = state.items.some(item => item.id === action.payload.id);
      if (!exists) {
        state.items.unshift({
          ...action.payload,
          addedAt: Date.now(),
        });
      }
    },

    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.id !== action.payload);
    },

    toggleFavourite(state, action: PayloadAction<FavouriteBookInput>) {
      const existingIndex = state.items.findIndex(item => item.id === action.payload.id);
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.unshift({
          ...action.payload,
          addedAt: Date.now(),
        });
      }
    },

    clearFavourites(state) {
      state.items = [];
    },
  },
  extraReducers: builder => {
    builder.addCase(hydrateFavourites.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export const { addFavourite, removeFavourite, toggleFavourite, clearFavourites } =
  favouritesSlice.actions;

export const favouritesReducer = favouritesSlice.reducer;

export const selectFavourites = (state: RootState): FavouriteBook[] => state.favourites.items;

export const selectFavouritesCount = (state: RootState): number => state.favourites.items.length;

export const selectFavouriteIdsMap = createSelector(
  [selectFavourites],
  (items): Record<string, true> => {
    const map: Record<string, true> = {};
    for (const item of items) {
      map[item.id] = true;
    }
    return map;
  },
);

export const selectIsFavourite = (state: RootState, bookId: string): boolean =>
  state.favourites.items.some(item => item.id === bookId);
