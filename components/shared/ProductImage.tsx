"use client";

import { useState } from "react";
import { imageUrl, type ImageSize } from "@/lib/image";

type Props = {
  src?: string;
  alt: string;
  size: ImageSize;
  className?: string;
  loading?: "eager" | "lazy";
};

export default function ProductImage({ src, alt, size, className, loading }: Props) {
  // A photo whose file no longer exists (deleted bucket, dead project) shows the same empty frame as a product without photo.
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || failedSrc === src) return null;

  const markFailed = () => setFailedSrc(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- imageUrl already points to a resized, converted file
    <img
      alt={alt}
      className={className}
      src={imageUrl(src, size)}
      loading={loading}
      onError={markFailed}
      // A server-rendered image can fail before hydration, when onError is not listening yet.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) markFailed();
      }}
    />
  );
}
