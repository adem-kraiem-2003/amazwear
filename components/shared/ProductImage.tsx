"use client";

import { useState } from "react";
import { imageSource, type ImageSize } from "@/lib/image";

type Props = {
  src?: string;
  alt: string;
  size: ImageSize;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high";
};

type Failure = { src: string; isOriginal: boolean };

/** React delays a page change until the photos of the next page are loaded, unless they have a load handler. */
const showPageAtOnce = () => {};

export default function ProductImage({ src, alt, size, className, loading, fetchPriority }: Props) {
  const [failure, setFailure] = useState<Failure>();

  if (!src) return null;

  const failed = failure?.src === src ? failure : undefined;
  // A photo whose file no longer exists (deleted bucket, dead project) shows the same empty frame as a product without photo.
  if (failed?.isOriginal) return null;

  // The host stops resizing new photos once its monthly quota is used: the original file still shows the product.
  const source = failed ? { src } : imageSource(src, size);
  const markFailed = () => setFailure({ src, isOriginal: source.src === src });

  return (
    // eslint-disable-next-line @next/next/no-img-element -- imageSource already points to resized, converted files
    <img
      // A new element for the original file: the old one would still report the failure of the resized one.
      key={failed ? "original" : "resized"}
      alt={alt}
      className={className}
      // Before src, so that the browser never starts on the largest file first.
      sizes={source.sizes}
      srcSet={source.srcSet}
      src={source.src}
      loading={loading}
      fetchPriority={fetchPriority}
      onLoad={showPageAtOnce}
      onError={markFailed}
      // A server-rendered image can fail before hydration, when onError is not listening yet.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) markFailed();
      }}
    />
  );
}
