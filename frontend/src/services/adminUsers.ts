export type AdminUser = {
  id: number;
  vardas: string;
  el_pastas: string;
  vaidmuo: "naudotojas" | "administratorius";
  aktyvus: number | boolean;
};

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await fetch("/api/admin/naudotojai", {
    credentials: "same-origin",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Nepavyko gauti naudotojų.");
  }

  return data.users;
}

export async function updateUserStatus(
  id: number,
  active: boolean,
): Promise<void> {
  const response = await fetch("/api/admin/naudotojo-busena", {
    method: "PATCH",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id,
      aktyvus: active,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Nepavyko pakeisti būsenos.");
  }
}
