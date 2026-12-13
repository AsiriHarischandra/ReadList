export interface FavouriteBook {
  /** Stripped Open Library work ID, e.g. "OL45883W" */
  id: string;
  title: string;
  author: string;
  firstPublishYear: number | null;
  coverUrl: string | null;
  addedAt: number;
}

export type FavouriteBookInput = Omit<FavouriteBook, 'addedAt'>;

export interface FavouritesState {
  items: FavouriteBook[];
}
