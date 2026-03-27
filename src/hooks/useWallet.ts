import { useMemo } from "react";
import type { Transaction } from "../types";
import { INITIAL_MOCK_BALANCE } from "../utils/constants";

/**
 * Balance = mock seed minus sum of completed purchase amounts (offline ledger).
 */
export function useWalletBalance(transactions: Transaction[]): number {
  return useMemo(() => {
    const spent = transactions.reduce((sum, t) => sum + t.amount, 0);
    return INITIAL_MOCK_BALANCE - spent;
  }, [transactions]);
}
