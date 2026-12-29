"use client";

import Link from "next/link";
import OrderLines from "@/components/checkout/OrderLines";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import { confirmationMessage } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { COLLECTION_PATH } from "@/lib/routes";
import SuccessAnimation from "./SuccessAnimation";
import SuccessSkeleton from "./SuccessSkeleton";
import { useConfirmedOrder } from "./use-confirmed-order";

export default function DesktopSuccess() {
  const order = useConfirmedOrder();
  if (!order) return <SuccessSkeleton />;

  return (
    <main className="flex-grow flex flex-col items-center justify-center px-margin-desktop py-24 min-h-[calc(100svh-7rem)]">
      <div className="w-full max-w-[600px] flex flex-col items-center text-center">
        <SuccessAnimation className="size-24 mb-12" />

        <h1 className="font-display-lg text-display-lg text-primary mb-4">Order received</h1>

        <p className="font-body-lg text-body-lg text-secondary mb-12">{confirmationMessage(order.phone)}</p>

        <div className="w-full bg-surface rounded-lg border border-surface-container p-8 mb-12 text-left flex flex-col gap-6">
          <div className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Order #{order.orderId}</div>
          <OrderLines items={order.items} />
          <div className="flex justify-between pt-4 border-t border-surface-container font-headline-md text-headline-md text-primary">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <Link href={COLLECTION_PATH} className={`px-8 ${SOLID_BUTTON}`}>
          Return to Catalog
        </Link>
      </div>
    </main>
  );
}
