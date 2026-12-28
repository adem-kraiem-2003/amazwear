"use client";

import Link from "next/link";
import { useCartStore } from "@/stores/cart-store";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import Drawer from "./Drawer";
import ProductImage from "@/components/shared/ProductImage";
import { COLLECTION_PATH } from "@/lib/routes";
import { cartTotal } from "@/lib/order";
import { cartUnits } from "@/lib/cart";
import { formatPrice } from "@/lib/price";

export default function CartDrawer() {
  const cartOpen = useCartStore((s) => s.cartOpen);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const cartItems = useCartStore((s) => s.cartItems);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  const close = () => setCartOpen(false);
  const subtotal = cartTotal(cartItems);

  return (
    <Drawer open={cartOpen} onClose={close} side="right" label="Shopping bag" className="w-[90%] bg-background md:max-w-md">
      <header className="flex items-center justify-between px-margin-mobile py-6 border-b border-surface-container shrink-0">
        <h2 className="font-headline-md text-headline-md text-primary tracking-tight">
          Shopping Bag ({cartUnits(cartItems)})
        </h2>
        <button
          aria-label="Close cart"
          className="-mr-2.5 flex size-11 items-center justify-center rounded-full text-secondary transition-[color,background-color,scale] hover:bg-surface-container hover:text-primary active:scale-90"
          onClick={close}
        >
          <PhosphorIcon icon="close" />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar flex flex-col">
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-7 px-8 py-16 text-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center">
                <PhosphorIcon icon="shopping_bag" size={40} className="text-outline" />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-surface-container-high flex items-center justify-center">
                <span className="font-label-sm text-[10px] text-secondary font-bold">0</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-w-[220px]">
              <h3 className="font-headline-md text-headline-md text-primary">
                Your bag is empty
              </h3>
              <p className="font-body-md text-body-md text-secondary leading-relaxed">
                Discover pieces crafted for those who set the tone.
              </p>
            </div>

            <Link
              href={COLLECTION_PATH}
              onClick={close}
              className="font-label-sm text-label-sm uppercase tracking-widest border border-primary text-primary px-8 py-4 hover:bg-primary hover:text-on-primary transition-[background-color,color,scale] active:scale-[0.97]"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="p-margin-mobile flex flex-col gap-8">
          {cartItems.map((item) => (
            <div key={`${item.id}-${item.color}-${item.size}`} className="flex gap-4">
              <div className="w-28 shrink-0 aspect-[4/5] bg-surface-container rounded-DEFAULT overflow-hidden">
                <ProductImage
                  alt={item.name}
                  className="w-full h-full object-cover"
                  src={item.image}
                  size="thumbnail"
                />
              </div>
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-body-md text-body-md font-medium text-primary leading-tight">
                      {item.name}
                    </h3>
                    <span className="font-body-md text-body-md text-primary shrink-0">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {item.colorHex && (
                      <span
                        className="w-3 h-3 rounded-full border border-outline-variant shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                    )}
                    {item.color && (
                      <p className="font-label-sm text-label-sm text-secondary">{item.color}</p>
                    )}
                    {item.size && (
                      <p className="font-label-sm text-label-sm text-secondary">
                        / Size: {item.size}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-surface-container rounded-DEFAULT bg-surface">
                    <button
                      aria-label="Decrease quantity"
                      className="hit-44 w-8 h-8 flex items-center justify-center text-secondary hover:text-primary transition-[color,scale] active:scale-90"
                      onClick={() => updateQuantity(item.id, item.color, item.size, -1)}
                    >
                      <PhosphorIcon icon="remove" size={16} />
                    </button>
                    <span className="w-6 text-center font-label-sm text-label-sm text-primary">
                      {item.quantity}
                    </span>
                    <button
                      aria-label="Increase quantity"
                      className="hit-44 w-8 h-8 flex items-center justify-center text-secondary hover:text-primary transition-[color,scale] active:scale-90"
                      onClick={() => updateQuantity(item.id, item.color, item.size, 1)}
                    >
                      <PhosphorIcon icon="add" size={16} />
                    </button>
                  </div>
                  <button
                    className="hit-44 font-label-sm text-label-sm text-secondary hover:text-primary underline underline-offset-4 decoration-outline-variant hover:decoration-primary transition-colors active:text-primary"
                    onClick={() => removeItem(item.id, item.color, item.size)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>
      {cartItems.length > 0 && (
        <footer className="border-t border-surface-container bg-background p-margin-mobile shrink-0 pb-10">
          <div className="flex flex-col gap-1 mb-6">
            <div className="flex justify-between items-baseline">
              <span className="font-body-md text-body-md text-secondary">Subtotal</span>
              <span className="font-headline-md text-headline-md text-primary">{formatPrice(subtotal)}</span>
            </div>
            <p className="font-label-sm text-label-sm text-secondary">
              Payment on delivery.
            </p>
          </div>
          <Link
            href="/checkout"
            className="w-full bg-primary text-on-primary font-label-sm text-label-sm uppercase tracking-widest py-4 rounded-lg flex items-center justify-center gap-2 hover:bg-on-surface transition-[background-color,scale] active:scale-[0.98]"
            onClick={close}
          >
            <span>Continue to Checkout</span>
            <PhosphorIcon icon="arrow_forward" size={18} />
          </Link>
        </footer>
      )}
    </Drawer>
  );
}
