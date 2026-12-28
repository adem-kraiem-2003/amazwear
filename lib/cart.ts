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

type LineIdentity = Pick<CartItem, "id" | "color" | "size">;

export function lineKey({ id, color, size }: LineIdentity): string {
  return `${id}-${color}-${size}`;
}

/** Puts a line at `index`, or adds its pieces to the line of the same variant. */
export function withLine(items: ReadonlyArray<CartItem>, line: CartItem, index: number): CartItem[] {
  const existing = items.find((item) => lineKey(item) === lineKey(line));
  if (existing) {
    return items.map((item) => (item === existing ? { ...item, quantity: item.quantity + line.quantity } : item));
  }
  return [...items.slice(0, index), line, ...items.slice(index)];
}

export type RemovedLine = { item: CartItem; index: number };
export type BagRow = { item: CartItem; isRemoved: boolean };

/** What the open bag shows: its lines, and the ones just removed, still at their place. */
export function bagRows(items: ReadonlyArray<CartItem>, removed: ReadonlyArray<RemovedLine>): BagRow[] {
  const present = new Set(items.map(lineKey));
  const gone = removed.filter(({ item }) => !present.has(lineKey(item))).sort((a, b) => a.index - b.index);
  return gone.reduce<BagRow[]>(
    (rows, { item, index }) => [...rows.slice(0, index), { item, isRemoved: true }, ...rows.slice(index)],
    items.map((item) => ({ item, isRemoved: false })),
  );
}

export function cartUnits(items: ReadonlyArray<Pick<CartItem, "quantity">>): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
