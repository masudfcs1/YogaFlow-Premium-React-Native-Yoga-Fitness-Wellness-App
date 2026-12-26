import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'yoga_slim_auth_token';
const REFRESH_KEY = 'yoga_slim_refresh_token';
const webMemoryFallback = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryFallback.set(key, value);
    try {
      window.sessionStorage?.setItem(key, value);
    } catch {
      // sessionStorage may be unavailable in private iframes
    }
    return;
  }
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.sessionStorage?.getItem(key) ?? webMemoryFallback.get(key) ?? null;
    } catch {
      return webMemoryFallback.get(key) ?? null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryFallback.delete(key);
    try {
      window.sessionStorage?.removeItem(key);
    } catch {
      // ignore
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  async saveTokens(accessToken: string, refreshToken?: string): Promise<void> {
    await setItem(TOKEN_KEY, accessToken);
    if (refreshToken) await setItem(REFRESH_KEY, refreshToken);
  },
  async getAccessToken(): Promise<string | null> {
    return getItem(TOKEN_KEY);
  },
  async getRefreshToken(): Promise<string | null> {
    return getItem(REFRESH_KEY);
  },
  async clearTokens(): Promise<void> {
    await Promise.all([deleteItem(TOKEN_KEY), deleteItem(REFRESH_KEY)]);
  },
};
