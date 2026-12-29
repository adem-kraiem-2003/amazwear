"use client";

import Link from "next/link";
import { forgetOrderMoment } from "@/components/order-moment/order-moment";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import { nextSteps } from "@/lib/order";
import { COLLECTION_PATH } from "@/lib/routes";
import OrderRecap from "./OrderRecap";
import { DesktopSuccessSkeleton } from "./SuccessSkeleton";
import { rank } from "./rank";
import { useArrival } from "./use-arrival";
import { useConfirmedOrder } from "./use-confirmed-order";
import "./success.css";

/** Built like the logo in its header: two halves, one on each side of the star's axis. */
export default function DesktopSuccess() {
  const order = useConfirmedOrder();
  const { arrival, heading } = useArrival();
  if (!order) return <DesktopSuccessSkeleton />;

  return (
    <main data-arrival={arrival} className="relative min-h-[calc(100svh-7rem)]">
      <span aria-hidden data-order-thread className="order-thread" />
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 px-margin-desktop py-20">
        <div className="flex flex-col items-end pr-16 text-right">
          <h1 ref={heading} tabIndex={-1} className="font-display-lg text-[clamp(56px,6vw,88px)] leading-none font-semibold tracking-tight uppercase text-primary outline-none">
            <span className="arrives-cut block">Order</span>{" "}
            <span className="arrives-cut block" style={rank(1)}>received</span>
          </h1>
          <p className="arrives mt-8 max-w-[34ch] text-balance font-body-lg text-body-lg text-secondary" style={rank(2)}>
            Thank you. Your order #{order.orderId} is registered.
          </p>
          <Link href={COLLECTION_PATH} className={`arrives mt-10 px-10 ${SOLID_BUTTON}`} style={rank(5)}>Continue shopping</Link>
        </div>
        <div className="pl-16">
          <ol aria-label="Next steps" className="flex flex-col gap-12">
            {nextSteps(order.phone).map((step, i) => (
              <li key={step.title} className="order-step relative" style={rank(3 + i)}>
                <h2 className="arrives font-label-sm text-label-sm uppercase tracking-widest text-primary">{step.title}</h2>
                <p className="arrives mt-3 max-w-[40ch] text-balance font-body-md text-body-md text-secondary">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="arrives mt-16 max-w-md" style={rank(6)} onAnimationEnd={forgetOrderMoment}>
            <OrderRecap order={order} />
          </div>
        </div>
      </div>
    </main>
  );
}
