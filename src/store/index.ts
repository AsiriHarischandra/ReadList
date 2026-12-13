import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '@features/auth/api/authApi';
import { authReducer } from '@features/auth/store/authSlice';
import { booksApi } from '@features/books/api/booksApi';
import { favouritesListenerMiddleware } from '@features/favourites/store/favouritesMiddleware';
import { favouritesReducer } from '@features/favourites/store/favouritesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(favouritesListenerMiddleware.middleware)
      .concat(authApi.middleware, booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
