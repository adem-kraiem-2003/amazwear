"use client";

import { useLayoutEffect, useRef, useState, ViewTransition, type UIEvent } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import PhotoPosition from "@/components/shared/PhotoPosition";
import ProductImage from "@/components/shared/ProductImage";
import { cardBackdrop } from "@/lib/image";
import PhotoCut from "./PhotoCut";
import PhotoZoom from "./PhotoZoom";
import { usePhotoChange } from "./use-photo-change";
import "@/styles/mobile.css";

type Zoom = { src: string; origin: HTMLImageElement; finger: { x: number; y: number } };

type Props = {
  images: string[];
  alt: string;
  index: number;
  /** Same name as the photo of the product's card: the browser carries one to the other. */
  sharedName: string;
  /** The photo that card was showing. */
  cardPhoto?: string;
  onIndexChange: (index: number) => void;
};

export default function ImageGallery({ images, alt, index, sharedName, cardPhoto, onIndexChange }: Props) {
  const { frame, change, endChange, followSwipe } = usePhotoChange(index);
  const onTrack = useRef(0);
  const [isTouched, setIsTouched] = useState(false);
  const [zoom, setZoom] = useState<Zoom | null>(null);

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

  const enlarge = (finger?: Zoom["finger"]) => {
    const origin = frame.current?.querySelector<HTMLImageElement>(`[data-photo="${index}"] img`);
    if (!origin) return;
    const { left, top, width, height } = origin.getBoundingClientRect();
    setZoom({ src: images[index], origin, finger: finger ?? { x: left + width / 2, y: top + height / 2 } });
  };

  // The next photos are only worth their weight once the shopper touches the gallery.
  const isWanted = (i: number) => i === index || (isTouched && Math.abs(i - index) === 1);

  return (
    <>
      <div className="relative aspect-4-5 bg-surface-container-low">
        <ViewTransition name={sharedName} share="carry" default="none">
          <div
            ref={frame}
            role="group"
            aria-label={`Photos of ${alt}`}
            tabIndex={0}
            className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar focus-visible:-outline-offset-2"
            onScroll={handleScroll}
            onPointerDown={() => setIsTouched(true)}
            onClick={({ clientX, clientY }) => enlarge({ x: clientX, y: clientY })}
          >
            {images.map((img, i) => (
              <div
                key={img}
                data-photo={i}
                className="w-full h-full flex-shrink-0 snap-center snap-always bg-cover"
                style={img === cardPhoto ? cardBackdrop(img) : undefined}
              >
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
        </ViewTransition>
        {change && <PhotoCut change={change} images={images} onEnd={endChange} />}
        {images[index] && (
          <button
            type="button"
            aria-label="Enlarge the photo"
            onClick={() => enlarge()}
            className="absolute bottom-3 right-3 flex size-11 items-center justify-center bg-surface text-primary transition-transform active:scale-90"
          >
            <PhosphorIcon icon="zoom_in" size={20} />
          </button>
        )}
      </div>
      {images.length > 1 && <PhotoPosition count={images.length} index={index} className="mx-margin-mobile mt-3" />}
      {zoom && <PhotoZoom {...zoom} alt={alt} onClose={() => setZoom(null)} />}
    </>
  );
}
