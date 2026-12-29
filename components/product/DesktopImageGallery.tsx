"use client";

import { ViewTransition } from "react";
import ProductImage from "@/components/shared/ProductImage";
import { cardBackdrop, loadPhoto } from "@/lib/image";
import DesktopMainPhoto from "./DesktopMainPhoto";
import PhotoCut from "./PhotoCut";
import { usePhotoChange } from "./use-photo-change";
import "@/styles/desktop.css";

type Props = {
  images: string[];
  alt: string;
  selectedIndex: number;
  /** Same name as the photo of the product's card: the browser carries one to the other. */
  sharedName: string;
  /** The photo that card was showing. */
  cardPhoto?: string;
  onSelect: (index: number) => void;
};

export default function DesktopImageGallery({ images, alt, selectedIndex, sharedName, cardPhoto, onSelect }: Props) {
  const { frame, change, endChange } = usePhotoChange(selectedIndex);
  const selected = images[selectedIndex];

  return (
    <div className="col-span-12 md:col-span-7 flex items-start gap-4 md:self-start md:sticky md:top-below-header">
      <div className="hidden md:block relative self-stretch w-20 flex-shrink-0">
        <div className="absolute inset-0 flex flex-col gap-2 overflow-y-auto no-scrollbar">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              aria-current={selectedIndex === i || undefined}
              onPointerEnter={() => loadPhoto(img)}
              onClick={() => onSelect(i)}
              className={`w-full flex-shrink-0 aspect-4-5 border p-0.5 transition-colors -outline-offset-2 ${
                selectedIndex === i ? "border-primary" : "border-transparent hover:border-outline-variant"
              }`}
            >
              <ProductImage alt={`${alt} thumbnail ${i + 1}`} className="w-full h-full object-cover" src={img} size="thumbnail" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div ref={frame} className="flex-grow aspect-4-5 relative bg-surface-container-low overflow-hidden">
        <ViewTransition name={sharedName} share="carry" default="none">
          <div data-photo={selectedIndex} className="w-full h-full bg-cover" style={selected && selected === cardPhoto ? cardBackdrop(selected) : undefined}>
            {selected && <DesktopMainPhoto key={selected} alt={alt} src={selected} />}
          </div>
        </ViewTransition>
        {change && <PhotoCut change={change} images={images} onEnd={endChange} />}
      </div>
    </div>
  );
}
