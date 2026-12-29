import ProductImage from "@/components/shared/ProductImage";
import type { PhotoChange } from "@/lib/photo-change";

type Props = {
  change: PhotoChange;
  images: string[];
  onEnd: () => void;
};

/** The old photo, laid over the new one. It leaves towards the photos that come before the new one. */
export default function PhotoCut({ change, images, onEnd }: Props) {
  const side = change.to > change.from ? "left" : "right";

  return (
    <div aria-hidden="true" className="photo-cut" data-leaving={change.isReady ? side : undefined}>
      <div className="photo-cut-window" onAnimationEnd={(event) => event.target === event.currentTarget && onEnd()}>
        <div className="photo-cut-content">
          <ProductImage alt="" src={images[change.from]} size="gallery" />
        </div>
      </div>
    </div>
  );
}
