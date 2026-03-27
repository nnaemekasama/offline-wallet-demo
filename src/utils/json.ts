/**
 * Safe JSON parse for user-supplied QR payloads (scanner / paste).
 */
export function tryParseJson<T>(raw: string): { ok: true; value: T } | { ok: false; error: string } {
  try {
    const value = JSON.parse(raw) as T;
    return { ok: true, value };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid JSON";
    return { ok: false, error: message };
  }
}
