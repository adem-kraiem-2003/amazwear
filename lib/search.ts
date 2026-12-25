import type { Product } from "./types";

const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function searchProducts(products: Product[], query: string): Product[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return products;

  return products.filter((product) => {
    const text = fold([product.name, product.category, ...product.colors.map((color) => color.name)].join(" "));
    return words.every((word) => text.includes(word));
  });
}
