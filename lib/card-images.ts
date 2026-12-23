import type { Product } from "./types";

type Photos = Pick<Product, "images" | "colors" | "colorImages">;

/** One photo per colour, or the whole gallery when a single one would be left. */
export function cardImages({ images, colors, colorImages = {} }: Photos): string[] {
  const galleries = colors.map(({ name }) => (colorImages[name]?.length ? colorImages[name] : images));
  const firstPhotos = new Set(galleries.flatMap((gallery) => gallery.slice(0, 1)));

  return firstPhotos.size > 1 ? [...firstPhotos] : [...new Set(galleries[0] ?? images)];
}
