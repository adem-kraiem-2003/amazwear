"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { OUTLINE_BUTTON } from "@/components/shared/button-looks";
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
        className={`px-8 ${OUTLINE_BUTTON}`}
      >
        Explore Collection
      </Link>
    </div>
  );
}
