import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { lineKey, restoreCartItems, withLine } from "@/lib/cart";
import { safeLocalStorage } from "./safe-storage";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  color: string;
  colorHex?: string;
  size: string;
  quantity: number;
};

type CartStore = {
  cartItems: CartItem[];
  cartOpen: boolean;
  menuOpen: boolean;
  /** The line the open bag was opened for. */
  lastAdded: string | null;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string, color: string, size: string) => void;
  restoreItem: (item: CartItem, index: number) => void;
  updateQuantity: (id: string, color: string, size: string, delta: number) => void;
  setCartOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
};

const STORAGE_KEY = "ryvo-cart";

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cartItems: [],
      cartOpen: false,
      menuOpen: false,
      lastAdded: null,

      addItem: (item) =>
        set((state) => ({
          cartItems: withLine(state.cartItems, { ...item, quantity: 1 }, state.cartItems.length),
          lastAdded: lineKey(item),
        })),

      removeItem: (id, color, size) =>
        set((state) => ({
          cartItems: state.cartItems.filter(
            (i) => !(i.id === id && i.color === color && i.size === size)
          ),
        })),

      restoreItem: (item, index) =>
        set((state) => ({ cartItems: withLine(state.cartItems, item, index) })),

      updateQuantity: (id, color, size, delta) =>
        set((state) => ({
          cartItems: state.cartItems
            .map((i) =>
              i.id === id && i.color === color && i.size === size
                ? { ...i, quantity: Math.max(0, i.quantity + delta) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      setCartOpen: (open) => set(open ? { cartOpen: true } : { cartOpen: false, lastAdded: null }),
      setMenuOpen: (open) => set({ menuOpen: open }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeLocalStorage),
      // Only the lines are kept: a drawer must not reopen by itself on the next visit.
      partialize: ({ cartItems }) => ({ cartItems }),
      merge: (saved, current) => (saved ? { ...current, cartItems: restoreCartItems(saved) } : current),
    }
  )
);

// A second tab must not overwrite what this one added.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) void useCartStore.persist.rehydrate();
  });
}
