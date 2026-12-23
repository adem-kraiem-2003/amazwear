"use client";

import Link from "next/link";
import CardCarousel from "@/components/catalogue/CardCarousel";
import QuickAddButton from "@/components/catalogue/QuickAddButton";
import SoldOutBadge from "@/components/shared/SoldOutBadge";
import type { Product } from "@/lib/types";
import { cardImages } from "@/lib/card-images";
import { formatPrice, priceLabel } from "@/lib/price";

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
        {product.soldOut ? (
          <SoldOutBadge className="absolute top-3 left-3 z-10 pointer-events-none" />
        ) : product.isNew ? (
          <span className="absolute top-3 left-3 z-10 bg-primary text-on-primary font-label-sm text-label-sm px-2 py-0.5 pointer-events-none">
            NEW
          </span>
        ) : null}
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
          {product.originalPrice != null && (
            <span className="text-secondary line-through text-sm">
              {formatPrice(product.originalPrice, product.currency)}
            </span>
          )}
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
