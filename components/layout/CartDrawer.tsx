"use client";

import { useCartStore } from "@/stores/cart-store";
import Bag from "./Bag";
import Drawer from "./Drawer";

export default function CartDrawer() {
  const cartOpen = useCartStore((s) => s.cartOpen);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const close = () => setCartOpen(false);

  return (
    <Drawer open={cartOpen} onClose={close} side="right" label="Shopping bag" className="w-[90%] bg-background md:max-w-md">
      <Bag onClose={close} />
    </Drawer>
  );
}
