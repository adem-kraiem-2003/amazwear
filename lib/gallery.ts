import type { Product } from "./types";

type Photos = Pick<Product, "images" | "colors" | "colorImages">;

export type GalleryPhoto = { src: string; colors: string[] };

/** Every colour's photos, in the order of the swatches; a photo several colours share appears once. */
export function galleryPhotos({ images, colors, colorImages = {} }: Photos): GalleryPhoto[] {
  const owners = new Map<string, string[]>();
  for (const { name } of colors) {
    for (const src of colorImages[name]?.length ? colorImages[name] : images) {
      owners.set(src, [...(owners.get(src) ?? []), name]);
    }
  }
  if (owners.size === 0) return images.map((src) => ({ src, colors: [] }));
  return [...owners].map(([src, names]) => ({ src, colors: names }));
}

/** The photo the shopper picked while it matches the chosen colour, otherwise that colour's first one. */
export function photoIndex(photos: GalleryPhoto[], color: string, picked: number): number {
  const photo = photos[picked];
  if (photo && (photo.colors.length === 0 || photo.colors.includes(color))) return picked;
  return Math.max(0, photos.findIndex((candidate) => candidate.colors.includes(color)));
}

/** Looking at another colour's photo chooses that colour, so the order matches what is on screen. */
export function colorOf(photo: GalleryPhoto | undefined, current: string): string {
  if (!photo || photo.colors.length === 0 || photo.colors.includes(current)) return current;
  return photo.colors[0];
}
