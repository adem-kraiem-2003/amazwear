"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import ProductImage from "@/components/shared/ProductImage";

const HOVER_ADVANCE_MS = 1200;

const ARROW_CLASS =
  "absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 flex items-center justify-center bg-surface/90 text-primary opacity-0 pointer-events-none focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:pointer-events-auto hover:bg-primary hover:text-on-primary active:scale-[0.93] transition-[opacity,transform,background-color,color] duration-150";

type Props = {
  images: string[];
  name: string;
  href: string;
  imageClassName: string;
  isLinkHidden?: boolean;
  isPriority?: boolean;
  /** Badges and buttons laid over the photo. */
  children?: ReactNode;
};

export default function CardCarousel({
  images,
  name,
  href,
  imageClassName,
  isLinkHidden = false,
  isPriority = false,
  children,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  // While a button or the hover scrolls the track, the slides passed on the way are not the current one.
  const scrollTarget = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const count = images.length;
  const hasControls = count > 1;

  const show = (next: number) => {
    setIndex(next);
    setFurthest((previous) => Math.max(previous, next));
  };

  const goTo = (next: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = (next + count) % count;
    scrollTarget.current = target;
    show(target);
    track.scrollTo({ left: target * track.clientWidth });
  };

  useEffect(() => {
    if (!isAdvancing) return;
    const timer = setTimeout(() => goTo(index + 1), HOVER_ADVANCE_MS);
    return () => clearTimeout(timer);
  });

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    const visible = Math.round(track.scrollLeft / track.clientWidth);
    if (scrollTarget.current !== null) {
      if (visible !== scrollTarget.current) return;
      scrollTarget.current = null;
    }
    show(visible);
  };

  const takeManualControl = () => {
    scrollTarget.current = null;
    setIsAdvancing(false);
  };

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && hasControls && !shouldReduceMotion) setIsAdvancing(true);
  };

  const handlePointerLeave = () => {
    if (!isAdvancing) return;
    setIsAdvancing(false);
    goTo(0);
  };

  const step = (offset: number) => {
    setIsAdvancing(false);
    goTo(index + offset);
  };

  return (
    <div className="relative" onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave}>
      <div className="relative w-full aspect-4-5 bg-surface-container-low overflow-hidden">
        <Link
          href={href}
          tabIndex={isLinkHidden ? -1 : undefined}
          aria-hidden={isLinkHidden || undefined}
          className="block w-full h-full"
        >
          <div
            ref={trackRef}
            tabIndex={-1}
            onScroll={handleScroll}
            onTouchStart={takeManualControl}
            onWheel={takeManualControl}
            className="flex w-full h-full overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {(hasControls ? images : [images[0]]).map((src, i) => (
              <div key={src ?? "empty"} className="w-full h-full flex-shrink-0 snap-start snap-always overflow-hidden">
                {i <= furthest + 1 && (
                  <ProductImage
                    alt={i === 0 ? name : `${name}, photo ${i + 1}`}
                    className={imageClassName}
                    src={src}
                    size="card"
                    loading={isPriority && i === 0 ? "eager" : "lazy"}
                  />
                )}
              </div>
            ))}
          </div>
        </Link>
        {children}
        {hasControls && (
          <>
            <button
              type="button"
              aria-label={`Previous photo of ${name}`}
              onClick={() => step(-1)}
              className={`${ARROW_CLASS} left-3`}
            >
              <PhosphorIcon icon="chevron_left" size={18} />
            </button>
            <button
              type="button"
              aria-label={`Next photo of ${name}`}
              onClick={() => step(1)}
              className={`${ARROW_CLASS} right-3`}
            >
              <PhosphorIcon icon="chevron_right" size={18} />
            </button>
          </>
        )}
      </div>
      {hasControls && (
        <>
          <div aria-hidden="true" data-carousel-indicator className="absolute inset-x-0 top-full mt-1.5 flex gap-1">
            {images.map((src, i) => (
              <span
                key={src}
                className={`h-0.5 flex-1 transition-colors duration-300 ${i === index ? "bg-primary" : "bg-outline-variant"}`}
              />
            ))}
          </div>
          <span className="sr-only" aria-live={isAdvancing ? "off" : "polite"}>
            {`Photo ${index + 1} of ${count}`}
          </span>
        </>
      )}
    </div>
  );
}
