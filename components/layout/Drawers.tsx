"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import CartDrawer from "./CartDrawer";
import MenuDrawer from "./MenuDrawer";

export default function Drawers() {
  const pathname = usePathname();

  // The browser's Back button changes the page without touching the drawers: they must not stay over the next one.
  useEffect(() => {
    const { setCartOpen, setMenuOpen } = useCartStore.getState();
    setCartOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <CartDrawer />
      <MenuDrawer />
    </>
  );
}
