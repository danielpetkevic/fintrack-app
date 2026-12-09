import { useCallback, useEffect, useState } from "react";
import {
  getTransactionCategories,
  getTransactions,
} from "@/services/transactions";
import type {
  Transaction,
  TransactionCategory,
} from "@/types/transaction";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Nepavyko gauti duomenų.";
}

export default function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [nextTransactions, nextCategories] = await Promise.all([
        getTransactions(),
        getTransactionCategories(),
      ]);
      setTransactions(nextTransactions);
      setCategories(nextCategories);
      setError("");
    } catch (caughtError) {
      setError(errorMessage(caughtError));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      try {
        const [nextTransactions, nextCategories] = await Promise.all([
          getTransactions(),
          getTransactionCategories(),
        ]);
        if (cancelled) return;

        setTransactions(nextTransactions);
        setCategories(nextCategories);
        setError("");
      } catch (caughtError) {
        if (!cancelled) {
          setError(errorMessage(caughtError));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  return { transactions, categories, loading, error, refresh };
}
