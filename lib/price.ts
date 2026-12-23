export const STORE_CURRENCY = "DT";

const amountFormat = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// The label is appended by hand: locale data differs between browsers, and server and client text must match.
export function formatPrice(amount: number, currency: string = STORE_CURRENCY): string {
  return `${amountFormat.format(amount)} ${currency}`.replace(/\s/g, "\u00a0");
}

export function priceLabel(amount: number, currency: string = STORE_CURRENCY): string {
  return amount > 0 ? formatPrice(amount, currency) : "";
}
