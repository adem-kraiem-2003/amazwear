"use client";

import { useLayoutEffect, useRef } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import ProductImage from "@/components/shared/ProductImage";
import { prefersReducedMotion } from "@/lib/motion";
import { placeOver, scrollUnderFinger } from "@/lib/photo-zoom";
import { lockPage } from "@/lib/scroll";

const GROW = { duration: 350, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
const SHRINK = { duration: 260, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" } as const;

type Props = {
  src: string;
  alt: string;
  /** The photo of the page that was touched. */
  origin: HTMLImageElement;
  finger: { x: number; y: number };
  onClose: () => void;
};

/** Where the large photo lies on the screen, whatever its animation is doing. */
const restingBox = (area: HTMLElement, large: HTMLElement) => ({
  left: -area.scrollLeft,
  top: -area.scrollTop,
  width: large.offsetWidth,
  height: large.offsetHeight,
});

/** The photo in large over the whole screen: it grows under the finger, which then moves it like a page. */
export default function PhotoZoom({ src, alt, origin, finger, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const isLeaving = useRef(false);

  useLayoutEffect(() => {
    if (!dialog.current || !area.current || !photo.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    const releasePage = lockPage();
    const from = origin.getBoundingClientRect();
    area.current.scrollTo({ ...scrollUnderFinger(finger, from, restingBox(area.current, photo.current)), behavior: "instant" });
    if (!prefersReducedMotion()) {
      photo.current.animate([{ transform: placeOver(from, restingBox(area.current, photo.current)) }, { transform: "none" }], GROW);
    }
    return releasePage;
  }, [origin, finger]);

  const leave = async () => {
    if (isLeaving.current) return;
    isLeaving.current = true;
    if (area.current && photo.current && !prefersReducedMotion()) {
      for (const part of [veil.current, closeButton.current]) part?.animate({ opacity: 0 }, SHRINK);
      const end = placeOver(origin.getBoundingClientRect(), restingBox(area.current, photo.current));
      await photo.current.animate({ transform: end }, SHRINK).finished;
    }
    // Closing gives the keyboard back to where it was, then reports through onClose.
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={`${alt}, large photo`}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
      onClose={onClose}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-clip bg-transparent backdrop:bg-transparent"
    >
      <div ref={veil} className="appear absolute inset-0 bg-surface" />
      <div
        ref={area}
        role="group"
        aria-label="Move the photo with the arrow keys"
        tabIndex={0}
        onClick={leave}
        className="absolute inset-0 overflow-auto overscroll-contain focus-visible:-outline-offset-2"
      >
        <div
          ref={photo}
          className="w-[240vw] md:w-[170vw] aspect-4-5 origin-top-left bg-cover"
          style={{ backgroundImage: `url("${origin.currentSrc}")` }}
        >
          <ProductImage alt={alt} className="size-full object-cover" src={src} size="zoom" />
        </div>
      </div>
      <button
        ref={closeButton}
        type="button"
        aria-label="Close large photo"
        onClick={leave}
        className="absolute right-3 top-3 flex size-11 items-center justify-center bg-surface text-primary transition-transform active:scale-90"
      >
        <PhosphorIcon icon="close" />
      </button>
    </dialog>
  );
}
