import { useCallback, useEffect, useState } from "react";
import {
  getTransactionCategories,
  getTransactions,
} from "@/services/transactions";
import type {
  Transaction,
  TransactionCategory,
  TransactionFiltersValue,
} from "@/types/transaction";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Nepavyko gauti duomenų.";
}

export default function useTransactions(filters: TransactionFiltersValue) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const nextTransactions = await getTransactions(filters);

      setTransactions(nextTransactions);
      setError("");
    } catch (caughtError) {
      setError(errorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    async function loadTransactions() {
      try {
        const nextTransactions = await getTransactions(filters);

        if (cancelled) return;

        setTransactions(nextTransactions);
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

    void loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const nextCategories = await getTransactionCategories();

        if (!cancelled) {
          setCategories(nextCategories);
        }
      } catch (caughtError) {
        if (!cancelled) {
          setError(errorMessage(caughtError));
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return { transactions, categories, loading, error, refresh };
}
