"use client";

import { useState } from "react";
import { cardPhoto } from "@/lib/card-photo";
import { galleryPhotos, openingPhoto } from "@/lib/gallery";
import { openingColor, openingSize } from "@/lib/stock";
import type { Product } from "@/lib/types";

/** What the page opens on, read once: coming from a card, the photo the shopper moved to there. */
export function useOpening(product: Product) {
  const [opening] = useState(() => {
    const card = cardPhoto(product.id);
    const { index, color } = openingPhoto(galleryPhotos(product), openingColor(product), card?.isPicked ? card.src : undefined);
    return { photo: index, color, size: openingSize(product, color), cardPhoto: card?.src };
  });
  return opening;
}
