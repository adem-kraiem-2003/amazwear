"use client";

import { useCartStore } from "@/stores/cart-store";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { cartUnits } from "@/lib/cart";

type Props = {
  className?: string;
  label?: string;
};

export default function CartButton({ className = "", label }: Props) {
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const units = useCartStore((s) => cartUnits(s.cartItems));
  const name = label || "Shopping bag";

  return (
    <button
      aria-label={units ? `${name}, ${units} ${units === 1 ? "item" : "items"}` : name}
      className={className}
      onClick={() => setCartOpen(true)}
    >
      <span className="relative inline-flex">
        {label ? <span>{label}</span> : <PhosphorIcon icon="shopping_bag" />}
        {units > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] leading-4 font-medium text-center"
          >
            {units}
          </span>
        )}
      </span>
    </button>
  );
}
