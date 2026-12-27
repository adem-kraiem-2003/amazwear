"use client";

import { useState } from "react";
import type { Category, Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import Pagination from "./Pagination";
import SearchBar from "./SearchBar";
import { searchProducts } from "@/lib/search";
import FadeInSection from "@/components/shared/FadeInSection";

type Props = {
  products: Product[];
  categories: Category[];
};

const ITEMS_PER_PAGE = 6;

export default function MobileCatalogue({ products, categories: _categories }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const found = searchProducts(products, query);
  const totalPages = Math.ceil(found.length / ITEMS_PER_PAGE);
  const start = (page - 1) * ITEMS_PER_PAGE;
  const visible = found.slice(start, start + ITEMS_PER_PAGE);
  const searched = query.trim();
  const handleSearch = (next: string) => {
    setQuery(next);
    setPage(1);
  };

  return (
    <main className="px-margin-mobile pt-6 flex flex-col gap-8">
      <SearchBar value={query} onChange={handleSearch} />
      {searched && found.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-body-md text-body-md text-secondary">No products match “{searched}”.</p>
          <button type="button" onClick={() => handleSearch("")} className="mt-4 font-label-sm text-label-sm text-primary underline underline-offset-2">
            Clear search
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10">
        {visible.map((p, idx) => (
          <FadeInSection key={p.id} delay={idx * 0.04} once={false} isFirstScreen={idx === 0}>
            <ProductCard product={p} isPriority={idx === 0} />
          </FadeInSection>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </main>
  );
}
