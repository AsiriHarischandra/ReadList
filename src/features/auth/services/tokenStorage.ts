import * as SecureStore from 'expo-secure-store';
import type { AuthUser, StoredAuthSession } from '../types/auth.types';

const AUTH_SESSION_KEY = 'com.readlist.auth.session';

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

function isValidAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.username === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.firstName === 'string' &&
    typeof candidate.lastName === 'string'
  );
}

/**
 * Isolated secure storage service backed strictly by expo-secure-store
 * (iOS Keychain / Android Keystore). No auth tokens ever touch AsyncStorage.
 */
export const tokenStorage = {
  async saveAuthSession(accessToken: string, user: AuthUser): Promise<void> {
    const payload = JSON.stringify({ accessToken, user } satisfies StoredAuthSession);
    await SecureStore.setItemAsync(AUTH_SESSION_KEY, payload, SECURE_STORE_OPTIONS);
  },

  async getAuthSession(): Promise<StoredAuthSession | null> {
    try {
      const raw = await SecureStore.getItemAsync(AUTH_SESSION_KEY);
      if (!raw) {
        return null;
      }

      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) {
        return null;
      }

      const candidate = parsed as Record<string, unknown>;
      if (
        typeof candidate.accessToken === 'string' &&
        candidate.accessToken.length > 0 &&
        isValidAuthUser(candidate.user)
      ) {
        return {
          accessToken: candidate.accessToken,
          user: candidate.user,
        };
      }

      return null;
    } catch {
      return null;
    }
  },

  async clearAuthSession(): Promise<void> {
    await SecureStore.deleteItemAsync(AUTH_SESSION_KEY);
  },
};
