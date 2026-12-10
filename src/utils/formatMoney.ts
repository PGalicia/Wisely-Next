const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** $1,099.00 */
export default function formatMoney(value: number): string {
  return usd.format(value);
}

/** $100 for whole amounts, $100.50 otherwise (used for the big budget figure). */
export function formatBudget(value: number): string {
  return Number.isInteger(value) ? usdWhole.format(value) : usd.format(value);
}
