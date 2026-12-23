"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import OrderLines from "@/components/checkout/OrderLines";
import { confirmationMessage } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { COLLECTION_PATH } from "@/lib/routes";
import SuccessAnimation from "./SuccessAnimation";
import { useConfirmedOrder } from "./use-confirmed-order";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: EASE, delay },
  };
}

export default function DesktopSuccess() {
  const order = useConfirmedOrder();
  if (!order) return null;

  return (
    <main className="flex-grow flex flex-col items-center justify-center px-margin-desktop py-24">
      <div className="w-full max-w-[600px] flex flex-col items-center text-center">
        <SuccessAnimation />

        <motion.h1 {...fadeUp(0.7)} className="font-display-lg text-display-lg text-primary mb-4">
          Order received
        </motion.h1>

        <motion.p {...fadeUp(0.85)} className="font-body-lg text-body-lg text-secondary mb-12">
          {confirmationMessage(order.phone)}
        </motion.p>

        <motion.div
          {...fadeUp(1.0)}
          className="w-full bg-surface rounded-lg border border-surface-container p-8 mb-12 text-left flex flex-col gap-6"
        >
          <div className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Order #{order.orderId}</div>
          <OrderLines items={order.items} />
          <div className="flex justify-between pt-4 border-t border-surface-container font-headline-md text-headline-md text-primary">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </motion.div>

        <motion.div {...fadeUp(1.15)} className="w-full flex justify-center">
          <Link
            href={COLLECTION_PATH}
            className="bg-primary text-on-primary font-label-sm text-label-sm tracking-widest uppercase py-4 px-8 rounded [@media(hover:hover)]:hover:bg-surface-tint transition-[background-color,transform] duration-200 text-center active:scale-[0.98]"
          >
            Return to Catalog
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
