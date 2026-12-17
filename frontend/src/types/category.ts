export type Category = {
  id: number;
  pavadinimas: string;
  tipas: "pajamos" | "islaidos";
  aktyvi: number | boolean;
};

export type CategoryPayload = {
  pavadinimas: string;
  tipas: Category["tipas"];
};

export type CategoryResponse = {
  message: string;
  id?: number;
};
