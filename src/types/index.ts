export type Transaction = {
  id: string;
  amount: number;
  timestamp: string;
  token: string;
};

/** Payload embedded in QR (stringified JSON). */
export type QRPayload = {
  id: string;
  amount: number;
  timestamp: string;
  token: string;
};

export type TokenRegistryEntry = {
  /** Epoch ms when this token is no longer valid */
  expiresAt: number;
};
