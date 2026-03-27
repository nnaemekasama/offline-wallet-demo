/** Time window for QR/token validity (merchant "freshness" check). Client-side only. */
export const TOKEN_TTL_MINUTES = 15;

export const TOKEN_TTL_MS = TOKEN_TTL_MINUTES * 60 * 1000;

/** Mock starting balance in minor units (dollars as decimal in UI). */
export const INITIAL_MOCK_BALANCE = 1000;
