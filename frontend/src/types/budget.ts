export type BudgetCategory = {
  kategorijos_id: number;
  pavadinimas: string;
  aktyvi: number;
  biudzeto_id: number | null;
  limitas: string | null;
  isleista: string;
  praeita_menesi_isleista: string;
};

export type BudgetOverview = {
  categories: BudgetCategory[];
  total_limit: string;
  total_spent: string;
  total_previous_month_spent: string;
};

export type BudgetPayload = {
  kategorijos_id: number;
  limitas: string;
};

export type PlannedIncomeResponse = {
  planuojamos_pajamos: string;
};
