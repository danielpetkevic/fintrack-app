import type {
  TransactionCategory,
  TransactionFiltersValue,
  TransactionPayload,
} from "@/types/transaction";

interface CategoriesResponse {
  categories: TransactionCategory[];
}

interface MessageResponse {
  message: string;
  id?: number;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
  });
  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Įvyko klaida.";

    throw new Error(message);
  }

  return data as T;
}

export async function getTransactions(filters: TransactionFiltersValue) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }

  const query = params.toString();
  const url = `/api/operacijos${query ? `?${query}` : ""}`;

  const response = await fetch(url, {
    credentials: "same-origin",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Nepavyko gauti operacijų.");
  }

  return data.operations;
}

export async function getTransactionCategories(): Promise<
  TransactionCategory[]
> {
  const data = await request<CategoriesResponse>("/api/kategorijos");
  return data.categories;
}

export function createTransaction(
  payload: TransactionPayload,
): Promise<MessageResponse> {
  return request("/api/operacijos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateTransaction(
  id: number,
  payload: TransactionPayload,
): Promise<MessageResponse> {
  return request(`/api/operacijos?id=${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteTransaction(id: number): Promise<MessageResponse> {
  return request(`/api/operacijos?id=${id}`, {
    method: "DELETE",
  });
}
