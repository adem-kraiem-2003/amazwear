"use client";

import { useEffect, useId, useRef } from "react";
import Fold from "@/components/shared/Fold";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import ProductImage from "@/components/shared/ProductImage";
import RollingNumber from "@/components/shared/RollingNumber";
import { formatPrice } from "@/lib/price";
import type { CartItem } from "@/stores/cart-store";

const STEP = "hit-44 w-8 h-8 flex items-center justify-center text-secondary hover:text-primary transition-[color,scale] active:scale-90";
const TEXT_BUTTON = "hit-44 font-label-sm text-label-sm underline underline-offset-4 decoration-outline-variant hover:decoration-primary transition-colors";

type Props = {
  item: CartItem;
  isNew: boolean;
  isRemoved: boolean;
  onQuantity: (delta: number) => void;
  onRemove: () => void;
  onUndo: () => void;
};

export default function BagLine({ item, isNew, isRemoved, onQuantity, onRemove, onUndo }: Props) {
  const line = useRef<HTMLLIElement>(null);
  const removeButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const wasRemoved = useRef(isRemoved);
  const noticeId = useId();

  useEffect(() => {
    if (isNew) line.current?.scrollIntoView({ block: "nearest" });
  }, [isNew]);

  // The button that was pressed folds away: the keyboard goes on from the one that takes its place.
  useEffect(() => {
    if (wasRemoved.current === isRemoved) return;
    wasRemoved.current = isRemoved;
    (isRemoved ? undoButton : removeButton).current?.focus({ preventScroll: true });
  }, [isRemoved]);

  return (
    <li ref={line}>
      <Fold open={!isRemoved}>
        <div className="flex gap-4 px-margin-mobile py-4">
          <div className={`w-28 shrink-0 self-start aspect-[4/5] bg-surface-container rounded-DEFAULT overflow-hidden ${isNew ? "cut-reveal" : ""}`}>
            <ProductImage alt={item.name} className="w-full h-full object-cover" src={item.image} size="thumbnail" />
          </div>
          <div className="flex-1 flex flex-col justify-between py-1">
            <div>
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-body-md text-body-md font-medium text-primary leading-tight">{item.name}</h3>
                <span className="font-body-md text-body-md text-primary shrink-0">{formatPrice(item.price)}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                {item.colorHex && (
                  <span
                    className="w-3 h-3 rounded-full border border-outline-variant shrink-0"
                    style={{ backgroundColor: item.colorHex }}
                  />
                )}
                {item.color && <p className="font-label-sm text-label-sm text-secondary">{item.color}</p>}
                {item.size && <p className="font-label-sm text-label-sm text-secondary">/ Size: {item.size}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-y-4 mt-4">
              <div className="flex items-center border border-surface-container rounded-DEFAULT bg-surface">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  className={STEP}
                  onClick={() => (item.quantity > 1 ? onQuantity(-1) : onRemove())}
                >
                  <PhosphorIcon icon="remove" size={16} />
                </button>
                <span className="w-6 text-center font-label-sm text-label-sm text-primary">
                  <RollingNumber>{String(item.quantity)}</RollingNumber>
                </span>
                <button type="button" aria-label="Increase quantity" className={STEP} onClick={() => onQuantity(1)}>
                  <PhosphorIcon icon="add" size={16} />
                </button>
              </div>
              <button ref={removeButton} type="button" className={`${TEXT_BUTTON} text-secondary hover:text-primary`} onClick={onRemove}>
                Remove
              </button>
            </div>
          </div>
        </div>
      </Fold>
      <Fold open={isRemoved}>
        <div className="flex items-center justify-between gap-4 px-margin-mobile py-5">
          <p id={noticeId} className="font-body-md text-body-md text-secondary">{item.name} removed</p>
          <button ref={undoButton} type="button" aria-describedby={noticeId} className={`${TEXT_BUTTON} text-primary`} onClick={onUndo}>
            Undo
          </button>
        </div>
      </Fold>
    </li>
  );
}
