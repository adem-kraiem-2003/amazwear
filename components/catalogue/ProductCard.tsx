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

export default function ProductCard({ product, isPriority = false }: Props) {
  const href = `/product/${product.id}`;

  return (
    <article className="flex flex-col gap-4 group">
      <CardCarousel
        images={cardImages(product)}
        name={product.name}
        href={href}
        imageClassName="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-105"
        isLinkHidden
        isPriority={isPriority}
      >
        <ProductBadge soldOut={product.soldOut} isNew={product.isNew} className="absolute top-3 left-3 z-10 pointer-events-none" />
        <QuickAddButton
          product={product}
          iconSize={22}
          className="absolute bottom-4 right-4 z-10 bg-primary text-on-primary w-12 h-12 rounded-full flex items-center justify-center md:hidden active:scale-90 transition-transform duration-150"
        />
      </CardCarousel>
      <Link href={href} className="flex flex-col gap-1.5">
        <h2 className="font-body-md text-body-md text-primary font-medium leading-snug">
          {product.name}
        </h2>
        <div className="flex items-center gap-2 font-body-md text-body-md">
          <span className="text-primary">
            {priceLabel(product.price, product.currency)}
          </span>
          <OldPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </div>
        {product.colors.length > 0 && (
          <div className="flex gap-1.5 mt-0.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                className="w-4 h-4 rounded-full border border-outline-variant"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        )}
        <span className="mt-1 font-label-sm text-label-sm text-secondary underline underline-offset-2 [@media(hover:hover)]:group-hover:text-primary transition-colors duration-150 w-max">
          View product
        </span>
      </Link>
    </article>
  );
}
