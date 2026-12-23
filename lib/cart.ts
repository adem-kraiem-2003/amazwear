import type { CartItem } from "../stores/cart-store";

const TEXT_FIELDS = ["id", "name", "image", "color", "size"] as const;

// What the browser kept may be old or edited by hand, so each line is checked before it is shown.
function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    TEXT_FIELDS.every((field) => typeof item[field] === "string") &&
    typeof item.price === "number" &&
    item.price >= 0 &&
    Number.isInteger(item.quantity) &&
    (item.quantity as number) > 0
  );
}

export function restoreCartItems(saved: unknown): CartItem[] {
  const items = (saved as { cartItems?: unknown } | null | undefined)?.cartItems;
  return Array.isArray(items) ? items.filter(isCartItem) : [];
}

export function cartUnits(items: ReadonlyArray<Pick<CartItem, "quantity">>): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
