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

const MONTH_FULL_NAMES = [
  "Sausis",
  "Vasaris",
  "Kovas",
  "Balandis",
  "Gegužė",
  "Birželis",
  "Liepa",
  "Rugpjūtis",
  "Rugsėjis",
  "Spalis",
  "Lapkritis",
  "Gruodis",
];

function getMonthParts(
  month: string,
  full = false,
): { year: string; abbreviation: string } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(month);

  if (!match) return null;

  const monthIndex = Number(match[2]) - 1;
  const abbreviation = full
    ? MONTH_FULL_NAMES[monthIndex]
    : MONTH_ABBREVIATIONS[monthIndex];

  return abbreviation ? { year: match[1], abbreviation } : null;
}

export function formatCategoryExpenseMonth(month: string): string {
  const parts = getMonthParts(month, true);

  return parts ? `${parts.abbreviation} ${parts.year}` : month;
}

export function formatCategoryExpenseMonthTick(month: string): string {
  return getMonthParts(month)?.abbreviation ?? month;
}
