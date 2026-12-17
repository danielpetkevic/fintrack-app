import { useEffect, useState } from "react";
import { getCategoryExpenses } from "@/services/categoryExpenses";
import { getErrorMessage } from "@/lib/notifications";
import type { CategoryExpenses } from "@/types/categoryExpenses";

type RequestState = {
  month: string;
  attempt: number;
  data: CategoryExpenses | null;
  loading: boolean;
  error: string;
};

export default function useCategoryExpenses(month: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<RequestState | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getCategoryExpenses(month, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setState({
          month,
          attempt,
          data,
          loading: false,
          error: "",
        });
      })
      .catch((caughtError: unknown) => {
        if (controller.signal.aborted) return;

        setState({
          month,
          attempt,
          data: null,
          loading: false,
          error: getErrorMessage(
            caughtError,
            "Nepavyko gauti kategorijų išlaidų suvestinės.",
          ),
        });
      });

    return () => controller.abort();
  }, [month, attempt]);

  const isCurrentRequest = state?.month === month && state.attempt === attempt;

  return {
    data: isCurrentRequest ? state.data : null,
    loading: !isCurrentRequest || state.loading,
    error: isCurrentRequest ? state.error : "",
    retry: () => setAttempt((currentAttempt) => currentAttempt + 1),
  };
}
