import type {
  Category,
  CategoryPayload,
  CategoryResponse,
} from "@/types/category";

const BASE_URL = "/api/admin/kategorijos";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Nepavyko atlikti veiksmo.");
  }

  return data as T;
}

export async function getCategories(): Promise<Category[]> {
  const data = await request<{ categories: Category[] }>(BASE_URL);

  return data.categories;
}

export function createCategory(
  payload: CategoryPayload,
): Promise<CategoryResponse> {
  return request(`${BASE_URL}/store`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateCategory(
  id: number,
  payload: CategoryPayload,
): Promise<CategoryResponse> {
  return request(`${BASE_URL}/update?id=${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateCategoryStatus(
  id: number,
  active: boolean,
): Promise<CategoryResponse> {
  return request(`${BASE_URL}/status?id=${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aktyvi: active }),
  });
}
