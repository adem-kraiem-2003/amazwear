export type CardPhoto = {
  src: string;
  /** The shopper moved to it, instead of leaving the card on its first photo. */
  isPicked: boolean;
};

// The photo each product's card shows. The product page reads it once, when it opens.
const shown = new Map<string, CardPhoto>();

export function noteCardPhoto(productId: string, src: string | undefined, isPicked = false): void {
  if (src) shown.set(productId, { src, isPicked });
}

export function cardPhoto(productId: string): CardPhoto | undefined {
  return shown.get(productId);
}
