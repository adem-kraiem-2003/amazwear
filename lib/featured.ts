import type { Product } from "./types";

/** The products of the home page: the campaign's first, then the new ones, then the others. What is sold out goes last. */
export function featuredProducts(products: readonly Product[], first: readonly string[], limit: number): Product[] {
  const rank = ({ id, isNew, soldOut }: Product) => {
    const place = first.indexOf(id);
    const kind = place >= 0 ? place : first.length + (isNew ? 0 : 1);
    return kind + (soldOut ? first.length + 2 : 0);
  };
  return [...products].sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}
