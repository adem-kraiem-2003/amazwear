"use client";

import Link from "next/link";
import CardCarousel from "@/components/catalogue/CardCarousel";
import QuickAddButton from "@/components/catalogue/QuickAddButton";
import ProductBadge from "@/components/shared/ProductBadge";
import type { Product } from "@/lib/types";
import { cardImages } from "@/lib/card-images";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";

type Props = {
  product: Product;
  isPriority?: boolean;
};

// More dots than this would not fit under a photo that is half a phone wide.
const MOST_DOTS = 4;

export default function ProductCard({ product, isPriority = false }: Props) {
  const href = `/product/${product.id}`;
  const moreColors = product.colors.length - MOST_DOTS;

  return (
    <article className="flex flex-col gap-3 group">
      <CardCarousel
        productId={product.id}
        images={cardImages(product)}
        name={product.name}
        href={href}
        sharedName={`photo-m-${product.id}`}
        isLinkHidden
        hasArrows={false}
        isPriority={isPriority}
      >
        <ProductBadge soldOut={product.soldOut} isNew={product.isNew} className="absolute top-2 left-2 z-10 pointer-events-none" />
        <QuickAddButton
          product={product}
          iconSize={22}
          className="absolute bottom-2 right-2 z-10 bg-primary text-on-primary size-11 rounded-full flex items-center justify-center md:hidden active:scale-90 transition-transform"
        />
      </CardCarousel>
      <Link href={href} className="flex flex-col gap-1.5">
        <h2 className="font-body-md text-body-md text-primary font-medium leading-snug line-clamp-2">
          {product.name}
        </h2>
        <div className="flex flex-wrap items-center gap-x-2 font-body-md text-body-md">
          <span className="text-primary">
            {priceLabel(product.price, product.currency)}
          </span>
          <OldPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </div>
        {product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mt-0.5">
            {product.colors.slice(0, MOST_DOTS).map((c) => (
              <span
                key={c.name}
                className="w-4 h-4 rounded-full border border-outline-variant"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
            {moreColors > 0 && (
              <span className="font-label-sm text-label-sm text-secondary">
                <span aria-hidden="true">+{moreColors}</span>
                <span className="sr-only">and {moreColors} more colors</span>
              </span>
            )}
          </div>
        )}
      </Link>
    </article>
  );
}
