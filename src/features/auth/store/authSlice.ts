import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { booksApi } from '@features/books/api/booksApi';
import type { RootState } from '@store/index';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../services/tokenStorage';
import type { AuthState, AuthUser, StoredAuthSession } from '../types/auth.types';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrating: true,
};

/**
 * Persists the token & user profile into expo-secure-store, then updates Redux state.
 */
export const completeLogin = createAsyncThunk<
  StoredAuthSession,
  { accessToken: string; user: AuthUser }
>('auth/completeLogin', async ({ accessToken, user }) => {
  await tokenStorage.saveAuthSession(accessToken, user);
  return { accessToken, user };
});

/**
 * Runs once on app start:
 * 1. Reads any stored session from expo-secure-store.
 * 2. Validates the token against DummyJSON GET /auth/me.
 * 3. Clears SecureStore if the server rejects the token (401/403).
 * 4. Falls back to the cached SecureStore profile if offline so the user stays signed in.
 */
export const restoreSession = createAsyncThunk<StoredAuthSession | null>(
  'auth/restoreSession',
  async (_, { dispatch }) => {
    const storedSession = await tokenStorage.getAuthSession();
    if (!storedSession) {
      return null;
    }

    const result = await dispatch(
      authApi.endpoints.getCurrentUser.initiate(storedSession.accessToken, {
        forceRefetch: true,
      }),
    );

    if (result.data) {
      const freshUser: AuthUser = {
        id: result.data.id,
        username: result.data.username,
        email: result.data.email,
        firstName: result.data.firstName,
        lastName: result.data.lastName,
        image: result.data.image,
      };
      await tokenStorage.saveAuthSession(storedSession.accessToken, freshUser);
      return { accessToken: storedSession.accessToken, user: freshUser };
    }

    const errorStatus =
      result.error && 'status' in result.error ? result.error.status : undefined;

    if (errorStatus === 401 || errorStatus === 403) {
      await tokenStorage.clearAuthSession();
      return null;
    }

    // Network/offline error: allow graceful offline session restoration from SecureStore
    return storedSession;
  },
);

/**
 * Clears expo-secure-store, resets RTK Query auth cache, and wipes Redux auth state.
 */
export const logout = createAsyncThunk<void>('auth/logout', async (_, { dispatch }) => {
  await tokenStorage.clearAuthSession();
  dispatch(authApi.util.resetApiState());
  dispatch(booksApi.util.resetApiState());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(completeLogin.fulfilled, (state, action) => {
        state.token = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isHydrating = false;
      })
      .addCase(restoreSession.pending, state => {
        state.isHydrating = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isHydrating = false;
        if (action.payload) {
          state.token = action.payload.accessToken;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSession.rejected, state => {
        state.isHydrating = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logout.fulfilled, state => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const authReducer = authSlice.reducer;

export const selectAuthUser = (state: RootState): AuthUser | null => state.auth.user;
export const selectIsAuthenticated = (state: RootState): boolean => state.auth.isAuthenticated;
export const selectIsHydrating = (state: RootState): boolean => state.auth.isHydrating;
