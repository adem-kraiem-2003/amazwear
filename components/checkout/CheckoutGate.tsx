"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { COLLECTION_PATH } from "@/lib/routes";
import { useCartStore } from "@/stores/cart-store";

export default function CheckoutGate({ children }: { children: ReactNode }) {
  const isEmpty = useCartStore((s) => s.cartItems.length === 0);
  if (!isEmpty) return <>{children}</>;

  return (
    <div className="flex flex-col items-center text-center gap-6 py-16">
      <h1 className="font-headline-md text-headline-md text-primary">Your bag is empty</h1>
      <Link
        href={COLLECTION_PATH}
        className="font-label-sm text-label-sm uppercase tracking-widest border border-primary text-primary px-8 py-3 hover:bg-primary hover:text-on-primary transition-[background-color,color] duration-200"
      >
        Explore Collection
      </Link>
    </div>
  );
}
