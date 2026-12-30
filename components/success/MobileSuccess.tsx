"use client";

import Link from "next/link";
import { forgetOrderMoment } from "@/components/order-moment/order-moment";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import { nextSteps } from "@/lib/order";
import { COLLECTION_PATH } from "@/lib/routes";
import OrderRecap from "./OrderRecap";
import { MobileSuccessSkeleton } from "./SuccessSkeleton";
import { rank } from "./rank";
import { useArrival } from "./use-arrival";
import { useConfirmedOrder } from "./use-confirmed-order";
import "./success.css";

export default function MobileSuccess() {
  const order = useConfirmedOrder();
  const { arrival, heading } = useArrival();
  if (!order) return <MobileSuccessSkeleton />;

  return (
    <main data-arrival={arrival} className="mx-auto w-full max-w-md px-margin-mobile pt-16 pb-12 text-center">
      <div className="relative flex flex-col items-center">
        <span aria-hidden data-order-thread className="order-thread" />
        <div className="arrives on-thread relative bg-background py-4">
          <h1 ref={heading} tabIndex={-1} className="font-display-lg text-display-lg uppercase text-primary outline-none">
            <span className="arrives-cut block">Order</span>{" "}
            <span className="arrives-cut block" style={rank(1)}>received</span>
          </h1>
          <p className="arrives mt-4 text-balance font-body-md text-body-md text-secondary" style={rank(2)}>
            Thank you. Your order #{order.orderId} is registered.
          </p>
        </div>
        <ol aria-label="Next steps" className="contents">
          {nextSteps(order.phone).map((step, i) => (
            <li key={step.title} className="arrives on-thread relative bg-background py-4" style={rank(3 + i)}>
              <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{step.title}</h2>
              <p className="mt-3 max-w-[34ch] text-balance font-body-md text-body-md text-secondary">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <Link href={COLLECTION_PATH} className={`arrives mt-6 w-full ${SOLID_BUTTON}`} style={rank(5)}>Continue shopping</Link>
      <div className="arrives mt-14" style={rank(6)} onAnimationEnd={forgetOrderMoment}>
        <OrderRecap order={order} />
      </div>
    </main>
  );
}
