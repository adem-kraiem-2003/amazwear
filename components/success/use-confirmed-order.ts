"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { COLLECTION_PATH } from "@/lib/routes";
import { useOrderStore } from "@/stores/order-store";

export function useConfirmedOrder() {
  const router = useRouter();
  const order = useOrderStore((s) => s.lastOrder);

  useEffect(() => {
    // getState, not the rendered value: during hydration React renders the server snapshot, which is always empty.
    if (!useOrderStore.getState().lastOrder) router.replace(COLLECTION_PATH);
  }, [router]);

  return order;
}
