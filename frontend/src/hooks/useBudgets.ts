import { useCallback, useEffect, useRef, useState } from "react";
import { getTransactionCategories } from "@/services/transactions";
import { getBudgetOverview, getPlannedIncome } from "@/services/budgets";
import type { BudgetCategory, BudgetOverview } from "@/types/budget";
import type { TransactionCategory } from "@/types/transaction";
import { getErrorMessage } from "@/lib/notifications";
import { BUDGET_CATEGORIES } from "@/constants/constants";
import { parseCents } from "@/lib/budget";

const budgetCategoryNames = new Set<string>(BUDGET_CATEGORIES);

function errorMessage(error: unknown): string {
  return getErrorMessage(error, "Nepavyko gauti biudžeto duomenų.");
}

function sumCategoryAmounts(
  categories: BudgetCategory[],
  getAmount: (category: BudgetCategory) => string | null,
): string {
  const total = categories.reduce((sum, category) => {
    const amount = getAmount(category);
    return sum + (amount === null ? 0n : parseCents(amount));
  }, 0n);
  const absolute = total < 0n ? -total : total;
  const sign = total < 0n ? "-" : "";

  return `${sign}${absolute / 100n}.${String(absolute % 100n).padStart(2, "0")}`;
}

export default function useBudgets(month: string) {
  const [overview, setOverview] = useState<BudgetOverview | null>(null);
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [plannedIncome, setPlannedIncome] = useState("0.00");
  const [loadedMonth, setLoadedMonth] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const loadData = useCallback(async () => {
    const [nextOverview, nextPlan, nextCategories] = await Promise.all([
      getBudgetOverview(month),
      getPlannedIncome(month),
      getTransactionCategories(),
    ]);
    const filteredOverviewCategories = nextOverview.categories.filter(
      (category) => budgetCategoryNames.has(category.pavadinimas),
    );
    const overview: BudgetOverview = {
      ...nextOverview,
      categories: filteredOverviewCategories,
      total_limit: sumCategoryAmounts(
        filteredOverviewCategories,
        (category) => category.limitas,
      ),
      total_spent: sumCategoryAmounts(
        filteredOverviewCategories,
        (category) => category.isleista,
      ),
      total_previous_month_spent: sumCategoryAmounts(
        filteredOverviewCategories,
        (category) => category.praeita_menesi_isleista,
      ),
    };

    return {
      overview,
      plannedIncome: nextPlan.planuojamos_pajamos,
      categories: BUDGET_CATEGORIES.map((name) =>
        nextCategories.find(
          (category) =>
            category.pavadinimas === name && category.tipas === "islaidos",
        ),
      ).filter((category) => category !== undefined),
    };
  }, [month]);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");

    try {
      const data = await loadData();
      if (currentRequest !== requestId.current) return;

      setOverview(data.overview);
      setPlannedIncome(data.plannedIncome);
      setCategories(data.categories);
      setLoadedMonth(month);
    } catch (caughtError) {
      if (currentRequest === requestId.current) {
        setError(errorMessage(caughtError));
      }
      throw caughtError;
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [loadData, month]);

  useEffect(() => {
    const currentRequest = ++requestId.current;

    async function load() {
      setError("");

      try {
        const data = await loadData();
        if (currentRequest !== requestId.current) return;

        setOverview(data.overview);
        setPlannedIncome(data.plannedIncome);
        setCategories(data.categories);
        setLoadedMonth(month);
      } catch (caughtError) {
        if (currentRequest === requestId.current) {
          setError(errorMessage(caughtError));
        }
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      requestId.current += 1;
    };
  }, [loadData, month]);

  return {
    overview: loadedMonth === month ? overview : null,
    categories,
    plannedIncome: loadedMonth === month ? plannedIncome : "0.00",
    loading,
    error,
    refresh,
  };
}
