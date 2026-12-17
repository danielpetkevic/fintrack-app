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
import { getErrorMessage } from "@/lib/notifications";

function errorMessage(error: unknown): string {
  return getErrorMessage(error, "Nepavyko gauti duomenų.");
}

export default function useTransactions(filters: TransactionFiltersValue) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const nextTransactions = await getTransactions(filters);

      setTransactions(nextTransactions);
      setTransactionsError("");
    } catch (caughtError) {
      setTransactionsError(errorMessage(caughtError));
      throw caughtError;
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
        setTransactionsError("");
      } catch (caughtError) {
        if (!cancelled) {
          setTransactionsError(errorMessage(caughtError));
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
          setCategoriesError("");
        }
      } catch (caughtError) {
        if (!cancelled) {
          setCategoriesError(errorMessage(caughtError));
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  const retry = useCallback(async () => {
    await Promise.all([
      refresh(),
      getTransactionCategories()
        .then((nextCategories) => {
          setCategories(nextCategories);
          setCategoriesError("");
        })
        .catch((caughtError) => {
          setCategoriesError(errorMessage(caughtError));
          throw caughtError;
        }),
    ]);
  }, [refresh]);

  return {
    transactions,
    categories,
    loading,
    error: transactionsError || categoriesError,
    refresh,
    retry,
  };
}
