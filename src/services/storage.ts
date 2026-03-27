import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEYS = {
  transactions: "@wallet/transactions",
  /** Opaque tokens issued at purchase; used for scanner existence check */
  tokenRegistry: "@wallet/tokenRegistry",
  usedTokens: "@wallet/usedTokens",
  lastQrPayload: "@wallet/lastQrPayload",
  /** Simulated "force offline" for demos without toggling airplane mode */
  simulateOffline: "@wallet/simulateOffline",
} as const;

export async function getJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setJson(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getString(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export async function setString(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}

export async function getBoolean(key: string): Promise<boolean | null> {
  const v = await AsyncStorage.getItem(key);
  if (v === "true") return true;
  if (v === "false") return false;
  return null;
}

export async function setBoolean(key: string, value: boolean): Promise<void> {
  await AsyncStorage.setItem(key, value ? "true" : "false");
}
