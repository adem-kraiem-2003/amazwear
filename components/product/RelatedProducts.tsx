import { ViewTransition } from "react";
import Link from "next/link";
import ProductImage from "@/components/shared/ProductImage";
import ProductBadge from "@/components/shared/ProductBadge";
import { noteCardPhoto } from "@/lib/card-photo";
import type { Product } from "@/lib/types";
import "@/styles/mobile.css";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";

type Props = {
  relatedProducts: Product[];
};

export default function RelatedProducts({ relatedProducts }: Props) {
  if (!relatedProducts.length) return null;

  return (
    <section className="py-8 flex flex-col gap-4">
      <h2 className="font-label-sm text-label-sm uppercase text-primary px-margin-mobile">Complete The Look</h2>
      <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar px-margin-mobile gap-4 pb-4">
        {relatedProducts.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} onNavigate={() => noteCardPhoto(p.id, p.images[0])} className="w-48 flex-shrink-0 snap-start flex flex-col gap-2 group">
            <ViewTransition name={`photo-m-${p.id}`} share="carry" default="none">
              <div className="aspect-[4/5] bg-surface-container rounded-DEFAULT overflow-hidden">
                <ProductImage alt={p.name} className="w-full h-full object-cover" src={p.images[0]} size="card" loading="lazy" />
              </div>
            </ViewTransition>
            <div className="flex flex-col">
              <span className="font-body-md text-body-md text-primary truncate">{p.name}</span>
              <span className="flex items-baseline gap-2 font-body-md text-body-md text-secondary">
                {priceLabel(p.price, p.currency)}
                <OldPrice price={p.price} originalPrice={p.originalPrice} currency={p.currency} />
              </span>
              <ProductBadge soldOut={p.soldOut} isNew={p.isNew} className="mt-1" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
