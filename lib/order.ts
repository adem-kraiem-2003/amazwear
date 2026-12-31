import { cartUnits } from "./cart";
import { formatPhone } from "./phone";
import type { CartItem } from "../stores/cart-store";
import type { OrderPayload } from "./types";

export type ShippingForm = Omit<OrderPayload, "cartItems" | "orderKey">;
export type Delivery = Pick<ShippingForm, "fullName" | "governorate" | "city" | "address">;

// The order API refuses more: see MAX_UNITS_PER_ORDER in django_ecomerce/api/serializers/commande.py.
export const MAX_ITEMS_PER_ORDER = 10;

export function tooManyItemsMessage(items: ReadonlyArray<Pick<CartItem, "quantity">>): string | null {
  const excess = cartUnits(items) - MAX_ITEMS_PER_ORDER;
  return excess > 0
    ? `An order is limited to ${MAX_ITEMS_PER_ORDER} items. Remove ${excess} from your bag to continue.`
    : null;
}

export function cartTotal(items: ReadonlyArray<Pick<CartItem, "price" | "quantity">>): number {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

export function buildOrderPayload(form: ShippingForm, items: ReadonlyArray<CartItem>): OrderPayload {
  return {
    ...form,
    cartItems: items.map(({ id, color, size, quantity, price }) => ({ id, color, size, quantity, price })),
  };
}

export function deliveryOf({ fullName, governorate, city, address }: ShippingForm): Delivery {
  return { fullName: fullName.trim(), governorate, city: city.trim(), address: address.trim() };
}

// The order API resolves every line to a product variant, so it rejects a line without a colour and a size.
export function missingVariantItems<T extends Pick<CartItem, "color" | "size">>(items: ReadonlyArray<T>): T[] {
  return items.filter((item) => !item.color || !item.size);
}

export type OrderStep = { title: string; text: string };

export function nextSteps(phone?: string): OrderStep[] {
  return [
    {
      title: "Phone confirmation",
      text: `Our team will call you${phone ? ` on ${formatPhone(phone)}` : ""} to confirm your order.`,
    },
    {
      title: "Preparation and delivery",
      text: "Once confirmed, your order is prepared and delivered to your address. You pay on delivery.",
    },
  ];
}

/** `details` is null when no answer came back: the shop may have the order, and the same key keeps it from being doubled. */
export function orderFailureMessage(details: ReadonlyArray<string> | null): string {
  if (!details) return "We couldn't reach the shop. Check your connection and try again: your order won't be placed twice.";
  return details.length
    ? `We couldn't place your order: ${details.join(" ")}`
    : "We couldn't place your order. Please try again in a moment.";
}

export function describeErrors(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(describeErrors);
}
