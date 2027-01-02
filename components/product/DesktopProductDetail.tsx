"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { Product } from "@/lib/types";
import { blockedLabel, colorsInStock, keepSize, sizesInStock, soldOutColors } from "@/lib/stock";
import { colorOf, galleryPhotos, photoIndex } from "@/lib/gallery";
import { loadPhoto } from "@/lib/image";
import { scrollToTop } from "@/lib/scroll";
import { usableGuide } from "@/lib/size-check";
import Accordion from "./Accordion";
import DesktopImageGallery from "./DesktopImageGallery";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import ShareButton from "./ShareButton";
import AddToCartButton from "./AddToCartButton";
import QuickOrder from "./QuickOrder";
import { useSizePrompt } from "./use-size-prompt";
import ProductBadge from "@/components/shared/ProductBadge";
import DesktopRelatedProducts from "./DesktopRelatedProducts";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";
import { useOpening } from "./use-opening";

// `loading` gives the panel its own boundary: without it the whole page hides while the panel loads.
const DesktopSizeCheck = dynamic(() => import("@/components/size-check/DesktopSizeCheck"), { loading: () => null });

type Props = {
  product: Product;
  relatedProducts: Product[];
};

const SECTION = "border-t border-outline-variant";

export default function DesktopProductDetail({ product, relatedProducts }: Props) {
  const opening = useOpening(product);
  const { sizes, askForSize } = useSizePrompt();
  const [selectedColor, setSelectedColor] = useState(opening.color);
  const [chosenSize, setChosenSize] = useState(opening.size);
  const inStock = sizesInStock(product, selectedColor);
  const selectedSize = keepSize(inStock, chosenSize);
  const [pickedPhoto, setPickedPhoto] = useState(opening.photo);

  const photos = galleryPhotos(product);
  const imageIndex = photoIndex(photos, selectedColor, pickedPhoto);
  const showPhoto = (index: number) => {
    setPickedPhoto(index);
    setSelectedColor(colorOf(photos[index], selectedColor));
  };

  const chooseColor = (color: string) => {
    setSelectedColor(color);
    scrollToTop();
  };

  const guide = usableGuide(product.sizeGuide);
  const [sizeCheck, setSizeCheck] = useState<"unused" | "open" | "closed">("unused");

  const cartImage = product.colorImages?.[selectedColor]?.[0] ?? product.images[0];
  const choiceSoldOut = product.soldOut || (Boolean(selectedColor) && inStock.length === 0);
  const blocked = blockedLabel(choiceSoldOut, selectedColor, selectedSize);

  const addToCart = (
    <AddToCartButton
      productId={product.id}
      productName={product.name}
      productPrice={product.price}
      productImage={cartImage}
      selectedColor={selectedColor}
      selectedColorHex={product.colors.find((c) => c.name === selectedColor)?.hex}
      selectedSize={selectedSize}
      soldOut={choiceSoldOut}
      outline={!product.soldOut}
    />
  );

  return (
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-desktop py-12">
      <div className="grid grid-cols-12 gap-gutter">
        <DesktopImageGallery
          images={photos.map((photo) => photo.src)}
          alt={product.name}
          selectedIndex={imageIndex}
          sharedName={`photo-d-${product.id}`}
          cardPhoto={opening.cardPhoto}
          onSelect={showPhoto}
        />
        <div className="col-span-12 md:col-span-5 md:pl-12 lg:pl-16 relative">
          <div className="sticky top-below-header flex flex-col pt-8 md:pt-0">
            <div className="mb-8">
              <div className="flex justify-between items-start gap-4 mb-2">
                <h1 className="font-headline-md text-headline-md text-primary">{product.name}</h1>
                <ShareButton name={product.name} />
              </div>
              <p className="flex items-baseline gap-2 font-body-lg text-body-lg text-secondary">
                {priceLabel(product.price, product.currency)}
                <OldPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
              </p>
              <ProductBadge soldOut={product.soldOut} isNew={product.isNew} className="inline-block mt-3" />
            </div>
            <div className="mb-8">
              <ColorSelector colors={product.colors} selectedColor={selectedColor} soldOut={soldOutColors(product)} onAim={(color) => loadPhoto(product.colorImages?.[color]?.[0])} onChange={chooseColor} />
            </div>
            <div ref={sizes} className="mb-10">
              <SizeSelector sizes={product.sizes ?? []} inStock={inStock} selectedSize={selectedSize} onChange={setChosenSize} onSizeCheck={guide ? () => setSizeCheck("open") : undefined} />
            </div>
            {product.soldOut ? (
              addToCart
            ) : (
              <QuickOrder
                product={product}
                color={selectedColor}
                size={selectedSize}
                image={cartImage}
                soldOut={choiceSoldOut}
                onSizeMissing={askForSize}
                placeSubmit={(submit) => <div className="mb-8 pb-8 border-b border-outline-variant">{submit}</div>}
                belowFields={(submit) => <div className="space-y-3">{submit}{!blocked && addToCart}</div>}
              />
            )}

            <div className="mt-8 border-b border-outline-variant">
              <Accordion title="Description" isOpenAtFirst className={SECTION}>
                <p className="pb-4 text-secondary font-body-md text-body-md">{product.description}</p>
              </Accordion>
              <Accordion title="Shipping &amp; Returns" className={SECTION}>
                <p className="pb-4 text-secondary font-body-md text-body-md">
                  Payment on delivery. Returns accepted within 30 days of delivery — items must be unworn and in original packaging.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>
      <DesktopRelatedProducts relatedProducts={relatedProducts} />
      {guide && sizeCheck !== "unused" && (
        <DesktopSizeCheck
          open={sizeCheck === "open"}
          onClose={() => setSizeCheck("closed")}
          guide={guide}
          inStock={inStock}
          color={product.soldOut ? "" : selectedColor}
          colorsWith={(size) => colorsInStock(product, size)}
          onChoose={(size, color) => {
            setChosenSize(size);
            if (color) chooseColor(color);
          }}
        />
      )}
    </main>
  );
}
