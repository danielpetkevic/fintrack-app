export type TransactionType = "pajamos" | "islaidos";

export interface TransactionCategory {
  id: number;
  pavadinimas: string;
  tipas: TransactionType;
}

export interface Transaction {
  id: number;
  kategorijos_id: number;
  suma: string;
  data: string;
  aprasymas: string | null;
  kategorija: string;
  tipas: TransactionType;
}

export interface TransactionPayload {
  kategorijos_id: number;
  suma: string;
  data: string;
  aprasymas: string;
}
