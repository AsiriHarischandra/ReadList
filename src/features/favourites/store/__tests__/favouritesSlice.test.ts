import type { RootState } from '@store/index';
import type { FavouriteBookInput, FavouritesState } from '../../types/favourite.types';
import {
  addFavourite,
  clearFavourites,
  favouritesReducer,
  hydrateFavourites,
  removeFavourite,
  selectFavouriteIdsMap,
  selectFavourites,
  selectFavouritesCount,
  selectIsFavourite,
  toggleFavourite,
} from '../favouritesSlice';

const bookA: FavouriteBookInput = {
  id: 'OL45883W',
  title: 'Fantastic Mr. Fox',
  author: 'Roald Dahl',
  firstPublishYear: 1970,
  coverUrl: 'https://covers.openlibrary.org/b/id/8739161-M.jpg',
};

const bookB: FavouriteBookInput = {
  id: 'OL82563W',
  title: 'Harry Potter and the Philosopher’s Stone',
  author: 'J. K. Rowling',
  firstPublishYear: 1997,
  coverUrl: null,
};

function makeRootState(favourites: FavouritesState): RootState {
  return { favourites } as RootState;
}

describe('favouritesSlice reducer & selectors', () => {
  it('adds favourites and prevents duplicate entries for the same book id', () => {
    let state: FavouritesState = { items: [] };

    state = favouritesReducer(state, addFavourite(bookA));
    state = favouritesReducer(state, addFavourite(bookB));
    state = favouritesReducer(state, addFavourite(bookA)); // duplicate add ignored

    expect(state.items).toHaveLength(2);
    // Most recently added appears first
    expect(state.items.map(item => item.id)).toEqual(['OL82563W', 'OL45883W']);
    expect(typeof state.items[0].addedAt).toBe('number');
  });

  it('removes a favourite by id without affecting remaining items', () => {
    let state: FavouritesState = { items: [] };
    state = favouritesReducer(state, addFavourite(bookA));
    state = favouritesReducer(state, addFavourite(bookB));

    state = favouritesReducer(state, removeFavourite('OL45883W'));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe('OL82563W');
  });

  it('toggles a book into and out of favourites and clears all', () => {
    let state: FavouritesState = { items: [] };

    // Toggle on
    state = favouritesReducer(state, toggleFavourite(bookA));
    expect(state.items.map(item => item.id)).toEqual(['OL45883W']);

    // Toggle off
    state = favouritesReducer(state, toggleFavourite(bookA));
    expect(state.items).toHaveLength(0);

    // Add both then clear
    state = favouritesReducer(state, toggleFavourite(bookA));
    state = favouritesReducer(state, toggleFavourite(bookB));
    expect(state.items).toHaveLength(2);

    state = favouritesReducer(state, clearFavourites());
    expect(state.items).toEqual([]);
  });

  it('hydrates persisted favourites from AsyncStorage via hydrateFavourites.fulfilled', () => {
    const persisted = [{ ...bookA, addedAt: 1700000000000 }];
    const state = favouritesReducer(
      { items: [] },
      hydrateFavourites.fulfilled(persisted, 'request-id'),
    );

    expect(state.items).toEqual(persisted);
  });

  it('selectors return accurate favourites list, count, lookup map, and membership flag', () => {
    let state: FavouritesState = { items: [] };
    state = favouritesReducer(state, addFavourite(bookA));

    const root = makeRootState(state);

    expect(selectFavourites(root)).toHaveLength(1);
    expect(selectFavouritesCount(root)).toBe(1);
    expect(selectFavouriteIdsMap(root)).toEqual({ OL45883W: true });
    expect(selectIsFavourite(root, 'OL45883W')).toBe(true);
    expect(selectIsFavourite(root, 'OL99999W')).toBe(false);
  });
});
