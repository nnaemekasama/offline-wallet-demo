import { useCallback, useEffect, useState } from "react";
import type { CompletePurchaseResult } from "../services/transactionService";
import { completePurchase } from "../services/transactionService";
import { useTransactions } from "./useTransactions";
import { useWalletBalance } from "./useWallet";

/**
 * Encapsulates purchase submission and list refresh so the screen stays thin.
 */
export function usePurchaseFlow() {
  const { transactions, refresh } = useTransactions();
  const balance = useWalletBalance(transactions);
  const [loading, setLoading] = useState(false);

  const submitPurchase = useCallback(
    async (amount: number): Promise<CompletePurchaseResult> => {
      setLoading(true);
      try {
        const result = await completePurchase(amount, balance);
        if (result.ok) {
          await refresh();
        }
        return result;
      } finally {
        setLoading(false);
      }
    },
    [balance, refresh]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { balance, loading, submitPurchase };
}
