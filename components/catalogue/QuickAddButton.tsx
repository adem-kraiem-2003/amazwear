"use client";

import Link from "next/link";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { quickAdd } from "@/lib/quick-add";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/stores/cart-store";

type Props = {
  product: Product;
  className: string;
  iconSize: number;
};

export default function QuickAddButton({ product, className, iconSize }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const action = quickAdd(product);

  if (action.kind === "unavailable") return null;

  const icon = <PhosphorIcon icon="add" size={iconSize} />;

  if (action.kind === "choose") {
    return (
      <Link href={`/product/${product.id}`} aria-label={`Choose options for ${product.name}`} className={className}>
        {icon}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addItem(action.line);
        setCartOpen(true);
      }}
      aria-label={`Add ${product.name} to cart`}
      className={className}
    >
      {icon}
    </button>
  );
}
