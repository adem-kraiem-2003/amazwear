"use client";

import { useLayoutEffect, useRef, useState, type UIEvent } from "react";
import PhotoPosition from "@/components/shared/PhotoPosition";
import ProductImage from "@/components/shared/ProductImage";
import PhotoCut from "./PhotoCut";
import { usePhotoChange } from "./use-photo-change";
import "@/styles/mobile.css";

type Props = {
  images: string[];
  alt: string;
  index: number;
  onIndexChange: (index: number) => void;
};

export default function ImageGallery({ images, alt, index, onIndexChange }: Props) {
  const { frame, change, endChange, followSwipe } = usePhotoChange(index);
  const onTrack = useRef(0);
  const [isTouched, setIsTouched] = useState(false);

  // A jump, not a glide: gliding would pass over other colours' photos and choose them on the way.
  useLayoutEffect(() => {
    const track = frame.current;
    if (!track || onTrack.current === index) return;
    onTrack.current = index;
    track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
  }, [frame, index]);

  const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    const { scrollLeft, clientWidth } = currentTarget;
    if (!clientWidth) return;
    const next = Math.round(scrollLeft / clientWidth);
    if (next === onTrack.current) return;
    onTrack.current = next;
    followSwipe(next);
    onIndexChange(next);
  };

  // The next photos are only worth their weight once the shopper touches the gallery.
  const isWanted = (i: number) => i === index || (isTouched && Math.abs(i - index) === 1);

  return (
    <>
      <div className="relative aspect-4-5 bg-surface-container-low">
        <div
          ref={frame}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
          onScroll={handleScroll}
          onPointerDown={() => setIsTouched(true)}
        >
          {images.map((img, i) => (
            <div key={img} data-photo={i} className="w-full h-full flex-shrink-0 snap-center snap-always">
              <ProductImage
                alt={`${alt} ${i + 1}`}
                className="w-full h-full object-cover"
                src={img}
                size="gallery"
                loading={isWanted(i) ? "eager" : "lazy"}
                fetchPriority={i === index ? "high" : undefined}
              />
            </div>
          ))}
        </div>
        {change && <PhotoCut change={change} images={images} onEnd={endChange} />}
      </div>
      {images.length > 1 && <PhotoPosition count={images.length} index={index} className="mx-margin-mobile mt-3" />}
    </>
  );
}
