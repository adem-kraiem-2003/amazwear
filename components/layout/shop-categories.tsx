"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Category } from "@/lib/types";

const Categories = createContext<readonly Category[]>([]);

/** The categories of the back-office, read once by the layout for every menu of the shop. */
export function CategoriesProvider({ categories, children }: { categories: readonly Category[]; children: ReactNode }) {
  return <Categories value={categories}>{children}</Categories>;
}

export const useShopCategories = () => useContext(Categories);
