"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import OrderLines from "@/components/checkout/OrderLines";
import { confirmationMessage } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { COLLECTION_PATH } from "@/lib/routes";
import { useConfirmedOrder } from "./use-confirmed-order";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay },
  };
}

export default function MobileSuccess() {
  const order = useConfirmedOrder();
  if (!order) return null;

  return (
    <main className="flex-1 w-full flex flex-col items-center justify-center max-w-sm mx-auto mt-24 mb-8 px-margin-mobile">
      <motion.div
        {...fadeUp(0)}
        className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-8 shadow-sm relative animate-circle-pop"
      >
        <svg className="w-10 h-10 text-on-primary absolute" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path className="mobile-check" d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>

      <motion.h1 {...fadeUp(0.35)} className="font-display-lg-mobile text-display-lg-mobile text-primary mb-3 text-center">
        Order received.
      </motion.h1>

      <motion.p {...fadeUp(0.45)} className="font-body-md text-body-md text-secondary text-center max-w-[280px] mb-10">
        {confirmationMessage(order.phone)}
      </motion.p>

      <motion.div
        {...fadeUp(0.55)}
        className="w-full border-t border-b border-surface-container py-4 flex flex-col items-center justify-center mb-10"
      >
        <span className="font-label-sm text-label-sm text-secondary uppercase mb-1">Order Number</span>
        <span className="font-headline-md text-headline-md text-primary">#{order.orderId}</span>
      </motion.div>

      <motion.div
        {...fadeUp(0.65)}
        className="w-full bg-surface-container-lowest rounded-lg p-3 border border-surface-container flex flex-col gap-4 mb-12 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
      >
        <OrderLines items={order.items} />
        <div className="flex justify-between pt-3 border-t border-surface-container font-body-md text-body-md text-primary font-medium">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </motion.div>

      <motion.div {...fadeUp(0.75)} className="w-full max-w-sm mx-auto flex flex-col gap-3 mt-auto pb-4">
        <Link
          href={COLLECTION_PATH}
          className="w-full h-12 bg-primary text-on-primary rounded font-label-sm text-label-sm uppercase tracking-widest flex items-center justify-center active:scale-[0.98] transition-transform duration-200"
        >
          Return to Catalog
        </Link>
      </motion.div>
    </main>
  );
}
