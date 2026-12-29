"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { OUTLINE_BUTTON } from "@/components/shared/button-looks";
import { useHydrated } from "@/components/shared/use-hydrated";
import { COLLECTION_PATH } from "@/lib/routes";
import { useCartStore } from "@/stores/cart-store";

export default function CheckoutGate({ children }: { children: ReactNode }) {
  const isHydrated = useHydrated();
  const isEmpty = useCartStore((s) => s.cartItems.length === 0);
  // Only the browser knows the bag: the server sends the form.
  if (!isHydrated || !isEmpty) return <>{children}</>;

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
