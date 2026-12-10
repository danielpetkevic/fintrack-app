import type { MonthlySummary } from "@/types/summary";

export async function getMonthlySummary(
  month: string,
  signal?: AbortSignal,
): Promise<MonthlySummary> {
  const params = new URLSearchParams({
    menuo: month,
  });

  const response = await fetch(`/api/suvestine?${params.toString()}`, {
    credentials: "same-origin",
    signal,
  });

  if (!response.ok) {
    throw new Error("Nepavyko gauti mėnesio suvestinės.");
  }

  return response.json();
}
