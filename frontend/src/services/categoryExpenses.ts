import type { CategoryExpenses } from "@/types/categoryExpenses";

export async function getCategoryExpenses(
  month: string,
  signal?: AbortSignal,
): Promise<CategoryExpenses> {
  const params = new URLSearchParams({ menuo: month });
  const response = await fetch(
    `/api/suvestine/kategoriju-islaidos?${params.toString()}`,
    {
      credentials: "same-origin",
      signal,
    },
  );
  const data = (await response.json()) as CategoryExpenses & {
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.message ?? "Nepavyko gauti kategorijų išlaidų suvestinės.",
    );
  }

  return data;
}
