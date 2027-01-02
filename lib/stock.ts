import type { Color, Product } from "./types";

// An older API sends no availability: every size then stays selectable and the order API remains the judge.
export function sizesInStock(product: Product, color: string): string[] {
  const sizes = product.sizes ?? [];
  if (product.soldOut) return [];
  if (!product.availableSizes) return sizes;
  const inStock = product.availableSizes[color] ?? [];
  return sizes.filter((size) => inStock.includes(size));
}

export function colorsInStock(product: Product, size: string): Color[] {
  return product.colors.filter((color) => sizesInStock(product, color.name).includes(size));
}

export function openingColor(product: Product): string {
  const buyable = product.colors.find((color) => sizesInStock(product, color.name).length > 0);
  return (buyable ?? product.colors[0])?.name ?? "";
}

// A guessed size comes back as a return, so one is picked only when there is no other.
export function openingSize(product: Product, color = openingColor(product)): string {
  const [only, ...others] = sizesInStock(product, color);
  return only && others.length === 0 ? only : "";
}

// The size on screen is never swapped for another one: with cash on delivery that becomes a return.
export function keepSize(inStock: ReadonlyArray<string>, chosen: string): string {
  return inStock.includes(chosen) ? chosen : "";
}

// A product that is sold out as a whole already says so, so no single colour is singled out.
export function soldOutColors(product: Product): string[] {
  if (product.soldOut) return [];
  return product.colors.map((color) => color.name).filter((name) => sizesInStock(product, name).length === 0);
}

export function blockedLabel(soldOut: boolean, color: string, size: string): string | undefined {
  if (soldOut) return "Sold out";
  if (!color) return "Unavailable";
  if (!size) return "Choose a size";
  return undefined;
}
