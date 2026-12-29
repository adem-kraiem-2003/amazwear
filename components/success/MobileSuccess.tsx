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

export default function MobileSuccess() {
  const order = useConfirmedOrder();
  if (!order) return <SuccessSkeleton />;

  return (
    <main className="flex-1 w-full flex flex-col items-center justify-center max-w-sm mx-auto mt-24 mb-8 px-margin-mobile">
      <SuccessAnimation className="size-20 mb-8" />

      <h1 className="font-display-lg-mobile text-display-lg-mobile text-primary mb-3 text-center">Order received.</h1>

      <p className="font-body-md text-body-md text-secondary text-center max-w-[280px] mb-10">
        {confirmationMessage(order.phone)}
      </p>

      <div className="w-full border-t border-b border-surface-container py-4 flex flex-col items-center justify-center mb-10">
        <span className="font-label-sm text-label-sm text-secondary uppercase mb-1">Order Number</span>
        <span className="font-headline-md text-headline-md text-primary">#{order.orderId}</span>
      </div>

      <div className="w-full bg-surface-container-lowest rounded-lg p-3 border border-surface-container flex flex-col gap-4 mb-12 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <OrderLines items={order.items} />
        <div className="flex justify-between pt-3 border-t border-surface-container font-body-md text-body-md text-primary font-medium">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="w-full max-w-sm mx-auto mt-auto pb-4">
        <Link href={COLLECTION_PATH} className={`w-full ${SOLID_BUTTON}`}>
          Return to Catalog
        </Link>
      </div>
    </main>
  );
}
