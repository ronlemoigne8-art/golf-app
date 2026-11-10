// Approximate exchange rates to USD, used only to filter and sort by price.
// Sample values; replace with a live rates source before launch.
const USD_PER_UNIT: Record<string, number> = {
  USD: 1,
  GBP: 1.27,
  EUR: 1.08,
  CAD: 0.73,
  AUD: 0.66,
  NZD: 0.6,
  JPY: 0.0067,
  CNY: 0.14,
  ZAR: 0.055,
  AED: 0.27,
  MAD: 0.1,
};

export function toUsd(amount: number, currency: string): number {
  const rate = USD_PER_UNIT[currency];
  if (rate === undefined) throw new Error(`Unknown currency: ${currency}`);
  return amount * rate;
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
