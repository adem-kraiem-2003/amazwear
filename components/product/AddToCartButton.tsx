"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { useCartStore } from "@/stores/cart-store";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { blockedLabel } from "@/lib/stock";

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
  const idleLabel = blocked ?? "Add to Cart";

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
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={Boolean(blocked)}
      className={`w-full h-12 rounded-DEFAULT font-label-sm text-label-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-[background-color,transform] duration-200 active:scale-[0.97] overflow-hidden relative disabled:bg-surface-container disabled:text-secondary disabled:cursor-not-allowed disabled:active:scale-100 ${
        added
          ? "bg-tertiary-container text-on-tertiary"
          : outline
            ? "border border-primary text-primary disabled:border-transparent"
            : "bg-primary text-on-primary"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {added ? (
          <m.span
            key="added"
            className="flex items-center gap-2"
            initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          >
            <span>Added</span>
            <PhosphorIcon icon="check" />
          </m.span>
        ) : (
          <m.span
            key="add"
            className="flex items-center gap-2"
            initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          >
            <span>{idleLabel}</span>
          </m.span>
        )}
      </AnimatePresence>
    </button>
  );
}
