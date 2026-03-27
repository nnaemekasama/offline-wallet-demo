import * as Crypto from "expo-crypto";
import type { QRPayload, Transaction } from "../types";
import { TOKEN_TTL_MS } from "../utils/constants";
import { getJson, setJson, STORAGE_KEYS } from "./storage";
import { registerToken } from "./tokenService";
import { saveLastQrPayload } from "./qrPayloadService";

async function loadTransactions(): Promise<Transaction[]> {
  const list = await getJson<Transaction[]>(STORAGE_KEYS.transactions);
  return list ?? [];
}

async function saveTransactions(list: Transaction[]): Promise<void> {
  await setJson(STORAGE_KEYS.transactions, list);
}

export async function getTransactions(): Promise<Transaction[]> {
  return loadTransactions();
}

export type CompletePurchaseResult =
  | { ok: true; transaction: Transaction; payload: QRPayload }
  | { ok: false; error: "insufficient_funds" | "invalid_amount" };

/**
 * Creates a transaction, registers token for scanner validation, persists last QR payload.
 */
export async function completePurchase(
  amount: number,
  currentBalance: number
): Promise<CompletePurchaseResult> {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "invalid_amount" };
  }
  if (amount > currentBalance) {
    return { ok: false, error: "insufficient_funds" };
  }

  const id = Crypto.randomUUID();
  const token = Crypto.randomUUID();
  const timestamp = new Date().toISOString();

  const transaction: Transaction = {
    id,
    amount,
    timestamp,
    token,
  };

  const payload: QRPayload = {
    id,
    amount,
    timestamp,
    token,
  };

  const list = await loadTransactions();
  list.unshift(transaction);
  await saveTransactions(list);

  const expiresAt = Date.now() + TOKEN_TTL_MS;
  await registerToken(token, expiresAt);
  await saveLastQrPayload(payload);

  return { ok: true, transaction, payload };
}
