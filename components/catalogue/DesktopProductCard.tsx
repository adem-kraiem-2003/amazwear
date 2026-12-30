import Link from "next/link";
import type { Product } from "@/lib/types";
import CardCarousel from "./CardCarousel";
import { CARD_CONTROL, CARD_CONTROL_REVEAL } from "./card-controls";
import QuickAddButton from "./QuickAddButton";
import ProductBadge from "@/components/shared/ProductBadge";
import { cardImages } from "@/lib/card-images";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";

/** What a card holds. The article around it, `group flex flex-col gap-4`, belongs to the list that shows it. */
export default function DesktopProductCard({ product, isPriority = false }: { product: Product; isPriority?: boolean }) {
  return (
    <>
      <CardCarousel
        productId={product.id}
        images={cardImages(product)}
        name={product.name}
        href={`/product/${product.id}`}
        sharedName={`photo-d-${product.id}`}
        isPriority={isPriority}
      >
        <ProductBadge soldOut={product.soldOut} isNew={product.isNew} className="absolute top-3 left-3 z-10 pointer-events-none" />
        <div className={`absolute bottom-4 inset-x-3 flex items-center justify-between ${CARD_CONTROL_REVEAL}`}>
          <Link href={`/product/${product.id}`} className={`${CARD_CONTROL} h-10 px-5 font-label-sm text-label-sm uppercase tracking-widest`}>
            View
          </Link>
          <QuickAddButton product={product} iconSize={18} className={`${CARD_CONTROL} size-10`} />
        </div>
      </CardCarousel>

      <Link href={`/product/${product.id}`} className="flex flex-col gap-1">
        <h2 className="font-body-md text-body-md text-primary font-medium leading-snug">
          {product.name}
        </h2>
        <div className="flex items-center gap-2 font-body-md text-body-md">
          <span className="text-primary">{priceLabel(product.price, product.currency)}</span>
          <OldPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </div>
        {product.colors.length > 0 && (
          <div className="flex gap-1.5 mt-1">
            {product.colors.map((c) => (
              <span
                key={c.name}
                className="w-3.5 h-3.5 rounded-full border border-outline-variant"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        )}
      </Link>
    </>
  );
}
