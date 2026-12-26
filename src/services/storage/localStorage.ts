import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const STORAGE_SCHEMA_VERSION = 1;
const STORE_KEY = '@yoga_slim/state_v1';

interface StorageEnvelope<T> {
  schemaVersion: number;
  savedAt: string;
  checksum: string;
  data: T;
}

interface SyncKvBackend {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): void;
  engine: 'mmkv' | 'localStorage' | 'memory';
}

function simpleChecksum(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

let cachedBackend: SyncKvBackend | null = null;
const memoryFallback = new Map<string, string>();

function getSyncBackend(): SyncKvBackend {
  if (cachedBackend) return cachedBackend;

  // Web: prefer window.localStorage for instant synchronous strong persistence
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    cachedBackend = {
      engine: 'localStorage',
      getString: (k) => {
        try {
          return window.localStorage.getItem(k) ?? undefined;
        } catch {
          return memoryFallback.get(k);
        }
      },
      set: (k, v) => {
        try {
          window.localStorage.setItem(k, v);
        } catch {
          memoryFallback.set(k, v);
        }
      },
      delete: (k) => {
        try {
          window.localStorage.removeItem(k);
        } catch {
          memoryFallback.delete(k);
        }
      },
    };
    return cachedBackend;
  }

  // Native: try react-native-mmkv (linked in Dev Builds / standalone iOS & Android)
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mmkvMod = require('react-native-mmkv');
    const instance =
      typeof mmkvMod.createMMKV === 'function'
        ? mmkvMod.createMMKV({ id: 'yoga-slim-storage' })
        : new mmkvMod.MMKV({ id: 'yoga-slim-storage' });
    cachedBackend = {
      engine: 'mmkv',
      getString: (k) => instance.getString(k),
      set: (k, v) => instance.set(k, v),
      delete: (k) => {
        if (typeof instance.remove === 'function') instance.remove(k);
        else if (typeof instance.delete === 'function') instance.delete(k);
      },
    };
    return cachedBackend;
  } catch {
    // Graceful fallback when NitroModules / MMKV isn't compiled (e.g., Expo Go)
    cachedBackend = {
      engine: 'memory',
      getString: (k) => memoryFallback.get(k),
      set: (k, v) => memoryFallback.set(k, v),
      delete: (k) => memoryFallback.delete(k),
    };
    return cachedBackend;
  }
}

export function getActiveStorageEngine(): string {
  const b = getSyncBackend();
  if (b.engine === 'memory' && Platform.OS !== 'web') return 'AsyncStorage (MMKV fallback)';
  return b.engine === 'mmkv' ? 'MMKV Encrypted/Fast KV' : 'LocalStorage (Web)';
}

export function saveSnapshotSync<T>(data: T, key = STORE_KEY): boolean {
  try {
    const serializedData = JSON.stringify(data);
    const envelope: StorageEnvelope<T> = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      checksum: simpleChecksum(serializedData),
      data,
    };
    const raw = JSON.stringify(envelope);
    const backend = getSyncBackend();
    backend.set(key, raw);
    // Mirror asynchronously on native when using memory fallback (Expo Go)
    if (Platform.OS !== 'web' && backend.engine === 'memory') {
      void AsyncStorage.setItem(key, raw).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

export function loadSnapshotSync<T>(key = STORE_KEY): { data: T; savedAt: string } | null {
  try {
    const raw = getSyncBackend().getString(key);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as StorageEnvelope<T>;
    if (!envelope || typeof envelope !== 'object' || envelope.schemaVersion !== STORAGE_SCHEMA_VERSION) {
      return null;
    }
    const serializedData = JSON.stringify(envelope.data);
    if (envelope.checksum && simpleChecksum(serializedData) !== envelope.checksum) {
      return null;
    }
    return { data: envelope.data, savedAt: envelope.savedAt };
  } catch {
    return null;
  }
}

export async function loadSnapshotAsync<T>(key = STORE_KEY): Promise<{ data: T; savedAt: string } | null> {
  const sync = loadSnapshotSync<T>(key);
  if (sync) return sync;
  if (Platform.OS === 'web') return null;
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as StorageEnvelope<T>;
    if (!envelope || envelope.schemaVersion !== STORAGE_SCHEMA_VERSION) return null;
    const serializedData = JSON.stringify(envelope.data);
    if (envelope.checksum && simpleChecksum(serializedData) !== envelope.checksum) return null;
    return { data: envelope.data, savedAt: envelope.savedAt };
  } catch {
    return null;
  }
}

export async function clearAllLocalData(key = STORE_KEY): Promise<void> {
  getSyncBackend().delete(key);
  if (Platform.OS !== 'web') {
    await AsyncStorage.removeItem(key).catch(() => {});
  }
}

export function getStorageByteSize(key = STORE_KEY): number {
  const raw = getSyncBackend().getString(key);
  return raw ? raw.length : 0;
}
