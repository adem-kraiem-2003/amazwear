import { ViewTransition } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { CARD_CONTROL_REVEAL } from "@/components/catalogue/card-controls";
import ProductImage from "@/components/shared/ProductImage";
import { noteCardPhoto } from "@/lib/card-photo";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";
import ProductBadge from "@/components/shared/ProductBadge";

type Props = {
  relatedProducts: Product[];
};

export default function DesktopRelatedProducts({ relatedProducts }: Props) {
  if (!relatedProducts.length) return null;

  return (
    <section className="mt-32">
      <h2 className="font-headline-md text-headline-md text-primary mb-12 text-center">Complete The Look</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter">
        {relatedProducts.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} onNavigate={() => noteCardPhoto(p.id, p.images[0])} className="group block">
            <div className="aspect-4-5 bg-surface-container-low mb-4 overflow-hidden relative">
              <ViewTransition name={`photo-d-${p.id}`} share="carry" default="none">
                <div className="w-full h-full">
                  <ProductImage alt={p.name} className="w-full h-full object-cover" src={p.images[0]} size="card" loading="lazy" />
                </div>
              </ViewTransition>
              <span aria-hidden="true" className={`absolute bottom-4 left-3 flex h-10 items-center bg-surface px-5 font-label-sm text-label-sm uppercase tracking-widest text-primary ${CARD_CONTROL_REVEAL}`}>
                View
              </span>
            </div>
            <h3 className="font-body-md text-body-md text-primary">{p.name}</h3>
            <p className="flex items-baseline gap-2 font-body-md text-body-md text-secondary mt-1">
              {priceLabel(p.price, p.currency)}
              <OldPrice price={p.price} originalPrice={p.originalPrice} currency={p.currency} />
            </p>
            <ProductBadge soldOut={p.soldOut} isNew={p.isNew} className="inline-block mt-2" />
          </Link>
        ))}
      </div>
    </section>
  );
}
