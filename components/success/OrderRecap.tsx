import OrderLines from "@/components/checkout/OrderLines";
import { formatPhone } from "@/lib/phone";
import { formatPrice } from "@/lib/price";
import type { PlacedOrder } from "@/stores/order-store";

export default function OrderRecap({ order }: { order: PlacedOrder }) {
  const { shipping } = order;

  return (
    <section aria-label="Your order" className="flex flex-col gap-6 text-left">
      <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">Order #{order.orderId}</h2>
      <OrderLines items={order.items} />
      <p className="flex justify-between border-t border-surface-container-highest pt-4 font-body-md text-body-md font-medium text-primary">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>
      {shipping && (
        <div className="flex flex-col gap-2 border-t border-surface-container-highest pt-4">
          <h3 className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">Delivery</h3>
          <address className="wrap-anywhere font-body-md text-body-md not-italic text-primary">
            <span className="block">{shipping.fullName}</span>
            <span className="block">{shipping.address}</span>
            <span className="block">{`${shipping.city}, ${shipping.governorate}`}</span>
            {order.phone && <span className="block">{formatPhone(order.phone)}</span>}
          </address>
        </div>
      )}
    </section>
  );
}
