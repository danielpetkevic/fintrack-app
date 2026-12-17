export function parseCents(amount: string | null | undefined): bigint {
  const value = amount ?? "0";
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value);

  if (!match) {
    throw new Error("Gautas neteisingas piniginės sumos formatas.");
  }

  const whole = BigInt(match[2]) * 100n;
  const fractional = BigInt((match[3] ?? "").padEnd(2, "0"));
  const cents = whole + fractional;

  return match[1] === "-" ? -cents : cents;
}

const currencyParts = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).formatToParts(0);

const integerFormatter = new Intl.NumberFormat("lt-LT", {
  maximumFractionDigits: 0,
});

export function formatCents(cents: bigint): string {
  const negative = cents < 0n;
  const absolute = negative ? -cents : cents;
  const whole = absolute / 100n;
  const fraction = String(absolute % 100n).padStart(2, "0");
  const formattedWhole = integerFormatter.format(whole);

  const formatted = currencyParts
    .map((part) => {
      if (part.type === "integer") return formattedWhole;
      if (part.type === "fraction") return fraction;
      return part.value;
    })
    .join("");

  return negative ? `-${formatted}` : formatted;
}

export function percentUsed(spent: string, limit: string): bigint | null {
  const spentCents = parseCents(spent);
  const limitCents = parseCents(limit);

  if (limitCents <= 0n) return null;

  return (spentCents * 100n + limitCents / 2n) / limitCents;
}
