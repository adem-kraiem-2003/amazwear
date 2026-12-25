export const STORE_CURRENCY = "DT";

const amountFormat = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// The label is appended by hand: locale data differs between browsers, and server and client text must match.
export function formatPrice(amount: number, currency: string = STORE_CURRENCY): string {
  return `${amountFormat.format(amount)} ${currency}`.replace(/\s/g, "\u00a0");
}

export function priceLabel(amount: number, currency: string = STORE_CURRENCY): string {
  return amount > 0 ? formatPrice(amount, currency) : "";
}

// An old price that is not higher than the one paid would announce a discount that does not exist.
export function oldPriceLabel(price: number, originalPrice: number | null | undefined, currency: string = STORE_CURRENCY): string {
  return price > 0 && originalPrice != null && originalPrice > price ? formatPrice(originalPrice, currency) : "";
}
