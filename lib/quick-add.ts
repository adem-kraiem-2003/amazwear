import type { CartItem } from "../stores/cart-store";
import type { Product } from "./types";

export type QuickAdd =
  | { kind: "add"; line: Omit<CartItem, "quantity"> }
  | { kind: "choose" }
  | { kind: "unavailable" };

export function quickAdd(product: Product): QuickAdd {
  if (product.soldOut || product.colors.length === 0) return { kind: "unavailable" };

  const variant = product.onlyVariant;
  if (!variant) return { kind: "choose" };

  return {
    kind: "add",
    line: {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      color: variant.color,
      colorHex: variant.colorHex,
      size: variant.size,
    },
  };
}
