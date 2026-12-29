"use client";

import { useMemo, useRef, useState, type Ref } from "react";
import Link from "next/link";
import type { Category, Product } from "@/lib/types";
import FilterSidebar, { FilterState, DEFAULT_FILTERS } from "./FilterSidebar";
import Pagination from "./Pagination";
import CardCarousel from "./CardCarousel";
import QuickAddButton from "./QuickAddButton";
import ProductBadge from "@/components/shared/ProductBadge";
import { cardImages } from "@/lib/card-images";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";
import DesktopHeader from "@/components/layout/DesktopHeader";
import { searchProducts } from "@/lib/search";
import { showFromStart } from "@/lib/scroll";
import { keepShown, revealStyle } from "@/components/shared/reveal";

// The cards follow one another when the page opens, not after a filter, a sort or a page change.
const STAGGER = 0.055;

type GridProps = {
  products: Product[];
  isOpening: boolean;
  ref: Ref<HTMLElement>;
};

function DesktopProductGrid({ products, isOpening, ref }: GridProps) {
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Products"
      className="grid grid-cols-2 lg:grid-cols-3 gap-x-gutter gap-y-12 scroll-mt-32 outline-none"
    >
      {products.map((p, idx) => (
        <article
          key={p.id}
          ref={keepShown}
          className="reveal group flex flex-col gap-4"
          style={revealStyle(isOpening ? idx * STAGGER : 0, { shift: 14, duration: 0.45 })}
        >
          <CardCarousel
            images={cardImages(p)}
            name={p.name}
            href={`/product/${p.id}`}
            imageClassName="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-105"
            isPriority={idx === 0}
          >
            <ProductBadge soldOut={p.soldOut} isNew={p.isNew} className="absolute top-3 left-3 z-10 pointer-events-none" />
            <div className="absolute inset-0 bg-black/10 opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="absolute bottom-4 left-0 right-0 px-4 flex items-center justify-between opacity-0 [@media(hover:hover)]:group-hover:opacity-100 pointer-events-none [@media(hover:hover)]:group-hover:pointer-events-auto transition-[opacity,transform] duration-300 translate-y-1 [@media(hover:hover)]:group-hover:translate-y-0">
              <Link
                href={`/product/${p.id}`}
                className="bg-primary text-on-primary font-label-sm text-label-sm uppercase tracking-widest py-2.5 px-5 active:scale-[0.97] transition-transform duration-150"
              >
                View
              </Link>
              <QuickAddButton
                product={p}
                iconSize={18}
                className="bg-primary text-on-primary w-10 h-10 flex items-center justify-center hover:bg-surface hover:text-primary border border-primary transition-colors duration-150 active:scale-[0.93] transition-transform"
              />
            </div>
          </CardCarousel>

          <Link href={`/product/${p.id}`} className="flex flex-col gap-1">
            <h2 className="font-body-md text-body-md text-primary font-medium leading-snug">
              {p.name}
            </h2>
            <div className="flex items-center gap-2 font-body-md text-body-md">
              <span className="text-primary">{priceLabel(p.price, p.currency)}</span>
              <OldPrice price={p.price} originalPrice={p.originalPrice} currency={p.currency} />
            </div>
            {p.colors.length > 0 && (
              <div className="flex gap-1.5 mt-1">
                {p.colors.map((c) => (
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
        </article>
      ))}
    </section>
  );
}

type Props = {
  products: Product[];
  categories: Category[];
};

const ITEMS_PER_PAGE = 12;

export default function DesktopCatalogue({ products, categories }: Props) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isOpening, setIsOpening] = useState(true);
  const grid = useRef<HTMLElement>(null);

  const availableSizes = useMemo(() => {
    const seen = new Set<string>();
    products.forEach((p) => p.sizes?.forEach((s) => seen.add(s)));
    return Array.from(seen);
  }, [products]);

  const availableColors = useMemo(() => {
    const seen = new Set<string>();
    const result: { name: string; hex: string }[] = [];
    products.forEach((p) =>
      p.colors.forEach((c) => {
        if (!seen.has(c.name)) {
          seen.add(c.name);
          result.push(c);
        }
      })
    );
    return result;
  }, [products]);

  const filtered = useMemo(() => {
    let result = searchProducts(products, query);

    if (filters.category) {
      result = result.filter((p) => p.category === filters.category);
    }
    if (filters.sizes.length > 0) {
      result = result.filter((p) =>
        p.sizes?.some((s) => filters.sizes.includes(s))
      );
    }
    if (filters.colors.length > 0) {
      result = result.filter((p) =>
        p.colors.some((c) => filters.colors.includes(c.name))
      );
    }

    switch (filters.sort) {
      case "price-asc":
        return [...result].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...result].sort((a, b) => b.price - a.price);
      case "new":
        return [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      default:
        return result;
    }
  }, [products, filters, query]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const start = (page - 1) * ITEMS_PER_PAGE;
  const visible = filtered.slice(start, start + ITEMS_PER_PAGE);

  const showPage = (next: number) => {
    setPage(next);
    setIsOpening(false);
  };

  const openPage = (next: number) => {
    showPage(next);
    showFromStart(grid.current);
  };

  const handleFiltersChange = (next: FilterState) => {
    setFilters(next);
    showPage(1);
  };

  const handleSearch = (next: string) => {
    setQuery(next);
    showPage(1);
  };
  const searched = query.trim();

  return (
    <>
    <DesktopHeader search={{ value: query, onChange: handleSearch }} />
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-desktop py-12">
      <h1 className="font-display-lg text-display-lg mb-10">Ready to Wear</h1>
      <div className="flex gap-12 items-start">
        <FilterSidebar
          categories={categories}
          availableSizes={availableSizes}
          availableColors={availableColors}
          filters={filters}
          resultCount={filtered.length}
          onChange={handleFiltersChange}
        />

        <div className="flex-1 min-w-0 flex flex-col gap-12">
          <DesktopProductGrid ref={grid} products={visible} isOpening={isOpening} />

          {visible.length === 0 && (
            <div className="py-24 text-center">
              <p className="font-body-md text-body-md text-secondary">
                {searched ? `No products match “${searched}”.` : "No products match your filters."}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleSearch("");
                  handleFiltersChange(DEFAULT_FILTERS);
                }}
                className="mt-4 font-label-sm text-label-sm text-primary underline underline-offset-2 hover:text-secondary transition-colors"
              >
                {searched ? "Show all products" : "Clear filters"}
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} onChange={openPage} />
          )}
        </div>
      </div>
    </main>
    </>
  );
}
