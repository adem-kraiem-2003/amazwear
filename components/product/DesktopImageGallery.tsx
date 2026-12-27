import ProductImage from "@/components/shared/ProductImage";
import "@/styles/desktop.css";

type Props = {
  images: string[];
  alt: string;
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export default function DesktopImageGallery({ images, alt, selectedIndex, onSelect }: Props) {
  return (
    <div className="col-span-12 md:col-span-7 flex items-start gap-4 md:self-start md:sticky md:top-32">
      <div className="hidden md:block relative self-stretch w-20 flex-shrink-0">
      <div className="absolute inset-0 flex flex-col gap-2 overflow-y-auto no-scrollbar">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => onSelect(i)}
            className={`w-full flex-shrink-0 aspect-4-5 relative border transition-colors group ${
              selectedIndex === i ? "border-outline" : "border-transparent hover:border-outline"
            }`}
          >
            <ProductImage alt={`${alt} thumbnail ${i + 1}`} className="w-full h-full object-cover" src={img} size="thumbnail" loading="lazy" />
            <div className="absolute inset-0 bg-surface/10 group-hover:bg-transparent transition-colors" />
          </button>
        ))}
      </div>
      </div>
      <div className="flex-grow aspect-4-5 relative bg-surface-container-low overflow-hidden">
        <ProductImage alt={alt} className="w-full h-full object-cover" src={images[selectedIndex]} size="gallery" fetchPriority="high" />
      </div>
    </div>
  );
}
