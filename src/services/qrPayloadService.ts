import type { QRPayload } from "../types";
import { getString, setString, STORAGE_KEYS } from "./storage";

export async function saveLastQrPayload(payload: QRPayload): Promise<void> {
  await setString(STORAGE_KEYS.lastQrPayload, JSON.stringify(payload));
}

export async function loadLastQrPayload(): Promise<QRPayload | null> {
  const raw = await getString(STORAGE_KEYS.lastQrPayload);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as QRPayload;
  } catch {
    return null;
  }
}
