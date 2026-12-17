const MONTH_ABBREVIATIONS = [
  "Sau",
  "Vas",
  "Kov",
  "Bal",
  "Geg",
  "Bir",
  "Lie",
  "Rgp",
  "Rgs",
  "Spa",
  "Lap",
  "Gru",
];

function getMonthParts(month: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(month);

  if (!match) return null;

  const monthIndex = Number(match[2]) - 1;
  const abbreviation = MONTH_ABBREVIATIONS[monthIndex];

  return abbreviation ? { year: match[1], abbreviation } : null;
}

export function formatCategoryExpenseMonth(month: string): string {
  const parts = getMonthParts(month);

  return parts ? `${parts.abbreviation} ${parts.year}` : month;
}

export function formatCategoryExpenseMonthTick(month: string): string {
  return getMonthParts(month)?.abbreviation ?? month;
}
