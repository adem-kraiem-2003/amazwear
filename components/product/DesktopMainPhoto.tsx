"use client";

import { useRef, useState, type MouseEvent } from "react";
import ProductImage from "@/components/shared/ProductImage";

type Props = {
  src: string;
  alt: string;
};

/** A click enlarges the photo around the pointer, which then moves it. The keyboard has the browser's own zoom. */
export default function DesktopMainPhoto({ src, alt }: Props) {
  const photo = useRef<HTMLDivElement>(null);
  const [isLarge, setIsLarge] = useState(false);

  const aim = ({ currentTarget, nativeEvent }: MouseEvent<HTMLElement>) => {
    const { offsetX, offsetY } = nativeEvent;
    photo.current?.style.setProperty(
      "transform-origin",
      `${(offsetX / currentTarget.offsetWidth) * 100}% ${(offsetY / currentTarget.offsetHeight) * 100}%`,
    );
  };

  return (
    <div
      onClick={(event) => {
        aim(event);
        setIsLarge(!isLarge);
      }}
      onMouseMove={isLarge ? aim : undefined}
      onMouseLeave={() => setIsLarge(false)}
      className={`size-full overflow-hidden ${isLarge ? "cursor-zoom-out" : "cursor-zoom-in"}`}
    >
      <div ref={photo} className={`pointer-events-none size-full transition-transform duration-move ${isLarge ? "scale-220" : ""}`}>
        <ProductImage alt={alt} className="size-full object-cover" src={src} size={isLarge ? "zoom" : "gallery"} fetchPriority="high" />
      </div>
    </div>
  );
}
