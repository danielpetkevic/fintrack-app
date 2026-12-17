import type {
  BudgetOverview,
  BudgetPayload,
  PlannedIncomeResponse,
} from "@/types/budget";

type MessageResponse = {
  message: string;
};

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
        : "Nepavyko atlikti veiksmo.";

    throw new Error(message);
  }

  return data as T;
}

function monthUrl(month: string): string {
  return `?menuo=${encodeURIComponent(month)}`;
}

export function getBudgetOverview(month: string): Promise<BudgetOverview> {
  return request(`/api/biudzetai${monthUrl(month)}`);
}

export function getPlannedIncome(
  month: string,
): Promise<PlannedIncomeResponse> {
  return request(`/api/biudzetai/planas${monthUrl(month)}`);
}

export function createBudget(
  month: string,
  payload: BudgetPayload,
): Promise<MessageResponse> {
  return request(`/api/biudzetai${monthUrl(month)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateBudget(
  id: number,
  payload: BudgetPayload,
): Promise<MessageResponse> {
  return request(`/api/biudzetai/update?id=${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteBudget(id: number): Promise<MessageResponse> {
  return request(`/api/biudzetai/delete?id=${id}`, {
    method: "DELETE",
  });
}

export function savePlannedIncome(
  month: string,
  plannedIncome: string,
): Promise<MessageResponse> {
  return request(`/api/biudzetai/planas${monthUrl(month)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planuojamos_pajamos: plannedIncome }),
  });
}
