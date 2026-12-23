import { formatPhone } from "./phone";
import type { CartItem } from "../stores/cart-store";
import type { OrderPayload } from "./types";

export type ShippingForm = Omit<OrderPayload, "cartItems" | "orderKey">;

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

// The order API resolves every line to a product variant, so it rejects a line without a colour and a size.
export function missingVariantItems<T extends Pick<CartItem, "color" | "size">>(items: ReadonlyArray<T>): T[] {
  return items.filter((item) => !item.color || !item.size);
}

export function confirmationMessage(phone?: string): string {
  const who = phone ? formatPhone(phone) : "you";
  return `We'll call ${who} to confirm your order. You pay on delivery.`;
}

export function orderFailureMessage(details: ReadonlyArray<string>): string {
  return details.length
    ? `We couldn't place your order: ${details.join(" ")}`
    : "We couldn't place your order. Please try again in a moment.";
}

export function describeErrors(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(describeErrors);
}
