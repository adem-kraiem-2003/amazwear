"use client";

import { useEffect, useRef, type UIEvent } from "react";
import ProductImage from "@/components/shared/ProductImage";
import "@/styles/mobile.css";

type Props = {
  images: string[];
  alt: string;
  index: number;
  onIndexChange: (index: number) => void;
};

export default function ImageGallery({ images, alt, index, onIndexChange }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const onScreen = useRef(0);

  // A jump, not a glide: gliding would pass over other colours' photos and choose them on the way.
  useEffect(() => {
    if (!track.current || onScreen.current === index) return;
    onScreen.current = index;
    track.current.scrollTo({ left: index * track.current.clientWidth, behavior: "instant" });
  }, [index]);

  const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    const { scrollLeft, clientWidth } = currentTarget;
    if (!clientWidth) return;
    const next = Math.round(scrollLeft / clientWidth);
    if (next === onScreen.current) return;
    onScreen.current = next;
    onIndexChange(next);
  };

  return (
    <>
      <div ref={track} className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar" onScroll={handleScroll}>
        {images.map((img, i) => (
          <ProductImage
            key={i}
            alt={`${alt} ${i + 1}`}
            className="w-full h-full object-cover snap-center flex-shrink-0"
            src={img}
            size="gallery"
            loading={i === index ? "eager" : "lazy"}
            fetchPriority={i === index ? "high" : undefined}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div aria-hidden="true" className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
          {images.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i === index ? "bg-primary" : "bg-surface-variant"}`} />
          ))}
        </div>
      )}
    </>
  );
}
