"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { OUTLINE_BUTTON, SOLID_BUTTON } from "@/components/shared/button-looks";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import SwapLabel from "@/components/shared/SwapLabel";
import { blockedLabel } from "@/lib/stock";

const ADDED_MS = 2200;

type Props = {
  productId?: string;
  productName?: string;
  productPrice?: number;
  productImage?: string;
  selectedColor?: string;
  selectedColorHex?: string;
  selectedSize?: string;
  soldOut?: boolean;
  outline?: boolean;
};

export default function AddToCartButton({
  productId,
  productName,
  productPrice,
  productImage,
  selectedColor,
  selectedColorHex,
  selectedSize,
  soldOut,
  outline,
}: Props) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const blocked = blockedLabel(Boolean(soldOut), selectedColor ?? "", selectedSize ?? "");

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MS);
    return () => clearTimeout(timer);
  }, [added]);

  const handleClick = () => {
    if (productId && productName) {
      addItem({
        id: productId,
        name: productName,
        price: productPrice ?? 0,
        image: productImage ?? "",
        color: selectedColor ?? "",
        colorHex: selectedColorHex,
        size: selectedSize ?? "",
      });
      setCartOpen(true);
    }
    setAdded(true);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={Boolean(blocked)}
      data-filled={added && !blocked ? "" : undefined}
      className={`w-full ${outline ? OUTLINE_BUTTON : SOLID_BUTTON}`}
    >
      <SwapLabel isSwapped={added && !blocked} next={<>Added <PhosphorIcon icon="check" /></>}>
        {blocked ?? "Add to Cart"}
      </SwapLabel>
    </button>
  );
}
