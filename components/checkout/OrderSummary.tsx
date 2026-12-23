"use client";

import { cartTotal } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { useCartStore } from "@/stores/cart-store";
import OrderLines from "./OrderLines";

type Props = {
  compact?: boolean;
};

export default function OrderSummary({ compact = false }: Props) {
  const items = useCartStore((s) => s.cartItems);

  return (
    <section className={`bg-surface-container-low rounded-lg p-6 flex flex-col gap-8 ${compact ? "" : "border border-surface-variant p-8"}`}>
      <h2 className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Order Summary</h2>
      <OrderLines items={items} />
      <div className="flex flex-col gap-2 pt-4 border-t border-surface-container">
        <div className="flex justify-between font-body-md text-body-md text-primary font-medium">
          <span>Total</span>
          <span>{formatPrice(cartTotal(items))}</span>
        </div>
        <p className="font-label-sm text-label-sm text-secondary">Payment on delivery.</p>
      </div>
    </section>
  );
}
