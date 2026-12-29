"use client";

import { useHydrated } from "@/components/shared/use-hydrated";
import { cartTotal } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { useCartStore } from "@/stores/cart-store";
import OrderLines from "./OrderLines";

type Props = {
  compact?: boolean;
};

function OrderLineSkeleton() {
  return (
    <div className="flex gap-4">
      <div className="h-24 w-20 shrink-0 shimmer rounded" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 shimmer rounded" />
        <div className="h-4 w-24 shimmer rounded" />
      </div>
    </div>
  );
}

export default function OrderSummary({ compact = false }: Props) {
  const isHydrated = useHydrated();
  const items = useCartStore((s) => s.cartItems);

  return (
    <section className={`bg-surface-container-low rounded-lg p-6 flex flex-col gap-8 ${compact ? "" : "border border-surface-variant p-8"}`}>
      <h2 className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Order Summary</h2>
      {isHydrated ? <OrderLines items={items} /> : <OrderLineSkeleton />}
      <div className="flex flex-col gap-2 pt-4 border-t border-surface-container">
        <div className="flex justify-between font-body-md text-body-md text-primary font-medium">
          <span>Total</span>
          {isHydrated ? <span>{formatPrice(cartTotal(items))}</span> : <span className="w-20 shimmer rounded" />}
        </div>
        <p className="font-label-sm text-label-sm text-secondary">Payment on delivery.</p>
      </div>
    </section>
  );
}
