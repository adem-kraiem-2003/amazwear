"use client";

import { useState } from "react";
import Link from "next/link";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import RollingNumber from "@/components/shared/RollingNumber";
import { bagRows, cartUnits, lineKey, type RemovedLine } from "@/lib/cart";
import { cartTotal } from "@/lib/order";
import { formatPrice } from "@/lib/price";
import { useCartStore } from "@/stores/cart-store";
import BagLine from "./BagLine";
import EmptyBag from "./EmptyBag";

/** What the bag drawer holds. A removed line can be brought back until the drawer is closed. */
export default function Bag({ onClose }: { onClose: () => void }) {
  const cartItems = useCartStore((s) => s.cartItems);
  const lastAdded = useCartStore((s) => s.lastAdded);
  const removeItem = useCartStore((s) => s.removeItem);
  const restoreItem = useCartStore((s) => s.restoreItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const [removed, setRemoved] = useState<RemovedLine[]>([]);
  const rows = bagRows(cartItems, removed);

  const remove = (index: number) => {
    const { item } = rows[index];
    setRemoved([...removed.filter((line) => lineKey(line.item) !== lineKey(item)), { item, index }]);
    removeItem(item.id, item.color, item.size);
  };

  const undo = (index: number) => {
    const { item } = rows[index];
    setRemoved(removed.filter((line) => lineKey(line.item) !== lineKey(item)));
    restoreItem(item, rows.slice(0, index).filter((row) => !row.isRemoved).length);
  };

  return (
    <>
      <header className="flex items-center justify-between px-margin-mobile py-6 border-b border-surface-container shrink-0">
        <h2 className="font-headline-md text-headline-md text-primary tracking-tight">Shopping Bag ({cartUnits(cartItems)})</h2>
        <button
          type="button"
          aria-label="Close cart"
          className="-mr-2.5 flex size-11 items-center justify-center rounded-full text-secondary transition-[color,background-color,scale] hover:bg-surface-container hover:text-primary active:scale-90"
          onClick={onClose}
        >
          <PhosphorIcon icon="close" />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar flex flex-col">
        {rows.length > 0 && (
          <ul className="py-1">
            {rows.map(({ item, isRemoved }, index) => (
              <BagLine
                key={lineKey(item)}
                item={item}
                isNew={lineKey(item) === lastAdded}
                isRemoved={isRemoved}
                onQuantity={(delta) => updateQuantity(item.id, item.color, item.size, delta)}
                onRemove={() => remove(index)}
                onUndo={() => undo(index)}
              />
            ))}
          </ul>
        )}
        {cartItems.length === 0 && <EmptyBag onLeave={onClose} />}
      </div>
      {cartItems.length > 0 && (
        <footer className="border-t border-surface-container bg-background p-margin-mobile shrink-0 pb-10">
          <div className="flex flex-col gap-1 mb-6">
            <div aria-live="polite" aria-atomic="true" className="flex justify-between items-baseline">
              <span className="font-body-md text-body-md text-secondary">Subtotal</span>
              <span className="font-headline-md text-headline-md text-primary">
                <RollingNumber>{formatPrice(cartTotal(cartItems))}</RollingNumber>
              </span>
            </div>
            <p className="font-label-sm text-label-sm text-secondary">
              Payment on delivery.
            </p>
          </div>
          <Link
            href="/checkout"
            className="w-full bg-primary text-on-primary font-label-sm text-label-sm uppercase tracking-widest py-4 rounded-lg flex items-center justify-center gap-2 hover:bg-on-surface transition-[background-color,scale] active:scale-[0.98]"
            onClick={onClose}
          >
            <span>Continue to Checkout</span>
            <PhosphorIcon icon="arrow_forward" size={18} />
          </Link>
        </footer>
      )}
    </>
  );
}
