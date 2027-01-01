"use client";

import { useRef, useState } from "react";
import type { Category, Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import Pagination from "./Pagination";
import SearchBar from "./SearchBar";
import { searchProducts } from "@/lib/search";
import { useAddressCategory } from "@/lib/use-address-category";
import { showFromStart } from "@/lib/scroll";
import FadeInSection from "@/components/shared/FadeInSection";
import { useHydrated } from "@/components/shared/use-hydrated";

type Props = {
  products: Product[];
  categories: Category[];
};

const ITEMS_PER_PAGE = 6;

export default function MobileCatalogue({ products, categories }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  // Coming from another page, the page change is the only movement.
  const [isStill, setIsStill] = useState(useHydrated());
  const list = useRef<HTMLElement>(null);
  const [isEverythingShown, setIsEverythingShown] = useState(false);
  const askedCategory = useAddressCategory(categories, () => {
    setIsEverythingShown(false);
    setQuery("");
    setPage(1);
  });
  const category = isEverythingShown ? undefined : askedCategory;
  const found = searchProducts(category ? products.filter((p) => p.category === category.id) : products, query);
  const totalPages = Math.ceil(found.length / ITEMS_PER_PAGE);
  const start = (page - 1) * ITEMS_PER_PAGE;
  const visible = found.slice(start, start + ITEMS_PER_PAGE);
  const searched = query.trim();
  const handleSearch = (next: string) => {
    setQuery(next);
    setPage(1);
  };
  const openPage = (next: number) => {
    setPage(next);
    setIsStill(false);
    showFromStart(list.current);
  };

  return (
    <main className="px-margin-mobile pt-6 flex flex-col gap-8">
      <h1 className="sr-only">Ready to Wear</h1>
      <SearchBar value={query} onChange={handleSearch} />
      {category && (
        <p className="flex items-baseline justify-between font-body-md text-body-md text-primary">
          {category.name}
          <button
            type="button"
            onClick={() => {
              setIsEverythingShown(true);
              setPage(1);
            }}
            className="hit-44 underline underline-offset-4"
          >
            Show everything
          </button>
        </p>
      )}
      {searched && found.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-body-md text-body-md text-secondary">No products match “{searched}”.</p>
          <button type="button" onClick={() => handleSearch("")} className="mt-4 font-label-sm text-label-sm text-primary underline underline-offset-2">
            Clear search
          </button>
        </div>
      )}
      <section
        ref={list}
        tabIndex={-1}
        aria-label="Products"
        className="grid grid-cols-1 min-[22.5rem]:grid-cols-2 gap-x-3 gap-y-10 outline-none"
      >
        {visible.map((p, idx) => (
          <FadeInSection key={p.id} delay={idx * 0.04} isFirstScreen={idx === 0} isStill={isStill}>
            <ProductCard product={p} isPriority={idx === 0} />
          </FadeInSection>
        ))}
      </section>
      <Pagination page={page} totalPages={totalPages} onChange={openPage} />
    </main>
  );
}
