export type CategoryExpenseMonth = {
  month: string;
  amount: number;
};

export type CategoryExpenses = {
  travel: CategoryExpenseMonth[];
  investments: CategoryExpenseMonth[];
};
