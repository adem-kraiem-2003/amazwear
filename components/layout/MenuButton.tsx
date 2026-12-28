"use client";

import { useCartStore } from "@/stores/cart-store";
import MenuIcon from "./MenuIcon";

type Props = {
  className?: string;
};

export default function MenuButton({ className = "" }: Props) {
  const setMenuOpen = useCartStore((s) => s.setMenuOpen);

  return (
    <button
      aria-label="Menu"
      className={className}
      onClick={() => setMenuOpen(true)}
    >
      <MenuIcon />
    </button>
  );
}
