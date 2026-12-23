"use client";

import { useState, type UIEvent } from "react";
import ProductImage from "@/components/shared/ProductImage";
import "@/styles/mobile.css";

type Props = {
  images: string[];
  alt: string;
};

export default function ImageGallery({ images, alt }: Props) {
  const [visible, setVisible] = useState(0);

  const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    const { scrollLeft, clientWidth } = currentTarget;
    if (clientWidth) setVisible(Math.round(scrollLeft / clientWidth));
  };

  return (
    <>
      <div className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar" onScroll={handleScroll}>
        {images.map((img, i) => (
          <ProductImage
            key={i}
            alt={`${alt} ${i + 1}`}
            className="w-full h-full object-cover snap-center flex-shrink-0"
            src={img}
            size="gallery"
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div aria-hidden="true" className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
          {images.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i === visible ? "bg-primary" : "bg-surface-variant"}`} />
          ))}
        </div>
      )}
    </>
  );
}
