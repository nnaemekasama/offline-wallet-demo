import type { QRPayload, TokenRegistryEntry } from "../types";
import { TOKEN_TTL_MS } from "../utils/constants";
import { getJson, setJson, STORAGE_KEYS } from "./storage";

type TokenRegistry = Record<string, TokenRegistryEntry>;

async function loadRegistry(): Promise<TokenRegistry> {
  const r = await getJson<TokenRegistry>(STORAGE_KEYS.tokenRegistry);
  return r ?? {};
}

async function saveRegistry(registry: TokenRegistry): Promise<void> {
  await setJson(STORAGE_KEYS.tokenRegistry, registry);
}

async function loadUsed(): Promise<Set<string>> {
  const list = await getJson<string[]>(STORAGE_KEYS.usedTokens);
  return new Set(list ?? []);
}

async function saveUsed(used: Set<string>): Promise<void> {
  await setJson(STORAGE_KEYS.usedTokens, [...used]);
}

/**
 * Register a token at purchase time. TTL is client-side only (demo / simulation).
 */
export async function registerToken(token: string, expiresAt: number): Promise<void> {
  const registry = await loadRegistry();
  registry[token] = { expiresAt };
  await saveRegistry(registry);
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

/**
 * Validates QR payload: registry membership, optional one-time use, and timestamp freshness.
 * Real systems would verify signatures server-side; here we use a local registry only.
 */
export async function validatePayload(payload: QRPayload): Promise<ValidationResult> {
  if (
    typeof payload.id !== "string" ||
    typeof payload.amount !== "number" ||
    typeof payload.timestamp !== "string" ||
    typeof payload.token !== "string"
  ) {
    return { valid: false, reason: "Malformed payload (missing or wrong types)" };
  }

  const used = await loadUsed();
  if (used.has(payload.token)) {
    return { valid: false, reason: "Token already used (one-time)" };
  }

  const registry = await loadRegistry();
  const entry = registry[payload.token];
  if (!entry) {
    return { valid: false, reason: "Unknown token (not issued by this wallet)" };
  }

  const now = Date.now();
  if (now > entry.expiresAt) {
    return { valid: false, reason: "Token expired (registry TTL)" };
  }

  const ts = new Date(payload.timestamp).getTime();
  if (Number.isNaN(ts)) {
    return { valid: false, reason: "Invalid timestamp" };
  }

  if (now - ts > TOKEN_TTL_MS) {
    return { valid: false, reason: `Transaction older than freshness window (${TOKEN_TTL_MS / 60000} min)` };
  }

  return { valid: true };
}

/** Mark token as consumed (e.g. after merchant scan). */
export async function markTokenUsed(token: string): Promise<void> {
  const used = await loadUsed();
  used.add(token);
  await saveUsed(used);
}
