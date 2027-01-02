import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "./cart-store";
import type { Delivery } from "../lib/order";

export type PlacedOrder = {
  orderId: number;
  items: CartItem[];
  total: number;
  phone?: string;
  // Missing from an order kept by a tab that was opened before it was saved.
  shipping?: Delivery;
};

type OrderStore = {
  lastOrder: PlacedOrder | null;
  setLastOrder: (order: PlacedOrder) => void;
};

export const useOrderStore = create<OrderStore>()(
  persist(
    (set) => ({
      lastOrder: null,
      setLastOrder: (lastOrder) => set({ lastOrder }),
    }),
    { name: "ryvo-last-order", storage: createJSONStorage(() => sessionStorage) }
  )
);
