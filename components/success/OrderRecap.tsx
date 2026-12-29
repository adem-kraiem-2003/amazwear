import OrderLines from "@/components/checkout/OrderLines";
import { formatPrice } from "@/lib/price";
import type { PlacedOrder } from "@/stores/order-store";

export default function OrderRecap({ order }: { order: PlacedOrder }) {
  return (
    <section aria-label="Your order" className="flex flex-col gap-6 text-left">
      <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">Order #{order.orderId}</h2>
      <OrderLines items={order.items} />
      <p className="flex justify-between border-t border-surface-container-highest pt-4 font-body-md text-body-md font-medium text-primary">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>
    </section>
  );
}
