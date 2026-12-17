import { useEffect, useState } from "react";
import { getMonthlySummary } from "@/services/summary";
import type { MonthlySummary } from "@/types/summary";
import { getErrorMessage } from "@/lib/notifications";

export default function useMonthlySummary(month: string) {
  const [summary, setSummary] = useState<MonthlySummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getMonthlySummary(month, controller.signal)
      .then((data) => {
        setSummary(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(getErrorMessage(err, "Nepavyko gauti duomenų."));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [month]);

  return {
    summary: summary?.menuo === month ? summary : null,
    loading: loading || summary?.menuo !== month,
    error,
  };
}
