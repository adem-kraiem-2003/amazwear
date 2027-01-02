"use client";

import { useMemo, useRef, useState, type Ref } from "react";
import type { Category, Product } from "@/lib/types";
import FilterSidebar, { FilterState, DEFAULT_FILTERS } from "./FilterSidebar";
import Pagination from "./Pagination";
import DesktopProductCard from "./DesktopProductCard";
import DesktopHeader from "@/components/layout/DesktopHeader";
import { searchProducts } from "@/lib/search";
import { useAddressCategory } from "@/lib/use-address-category";
import { showFromStart } from "@/lib/scroll";
import { keepShown, revealStyle } from "@/components/shared/reveal";
import { useHydrated } from "@/components/shared/use-hydrated";

const STAGGER = 0.055;

/** One after the other when the site opens here, together after a filter, a sort or a page change. */
type Entrance = "cascade" | "together" | "none";

type GridProps = {
  products: Product[];
  entrance: Entrance;
  ref: Ref<HTMLElement>;
};

function DesktopProductGrid({ products, entrance, ref }: GridProps) {
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Products"
      className="grid grid-cols-2 lg:grid-cols-3 gap-x-gutter gap-y-12 outline-none"
    >
      {products.map((p, idx) => (
        <article
          key={p.id}
          ref={keepShown}
          className={`group flex flex-col gap-4 ${entrance === "none" ? "" : "reveal"}`}
          style={revealStyle(entrance === "cascade" ? idx * STAGGER : 0, { shift: 14, duration: 0.45 })}
        >
          <DesktopProductCard product={p} isPriority={idx === 0} />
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
  const [chosenFilters, setFilters] = useState<FilterState | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const askedCategory =
    useAddressCategory(categories, () => {
      setFilters(null);
      setQuery("");
      setPage(1);
    })?.id ?? "";
  const filters = useMemo(() => chosenFilters ?? { ...DEFAULT_FILTERS, category: askedCategory }, [chosenFilters, askedCategory]);
  // Coming from another page, the page change is the only movement.
  const [entrance, setEntrance] = useState<Entrance>(useHydrated() ? "none" : "cascade");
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
    setEntrance("together");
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
          <DesktopProductGrid ref={grid} products={visible} entrance={entrance} />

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
