"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Product } from "@/lib/types";
import { blockedLabel, colorsInStock, keepSize, openingColor, sizesInStock, soldOutColors } from "@/lib/stock";
import { colorOf, galleryPhotos, photoIndex } from "@/lib/gallery";
import { loadPhoto } from "@/lib/image";
import { scrollToTop } from "@/lib/scroll";
import { usableGuide } from "@/lib/size-check";
import "@/styles/mobile.css";
import ImageGallery from "./ImageGallery";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import AddToCartButton from "./AddToCartButton";
import ProductInfo from "./ProductInfo";
import QuickOrder from "./QuickOrder";
import RelatedProducts from "./RelatedProducts";
import { useOpening } from "./use-opening";
import { useSizePrompt } from "./use-size-prompt";
import OldPrice from "@/components/shared/OldPrice";
import { priceLabel } from "@/lib/price";

// `loading` gives the panel its own boundary: without it the whole page hides while the panel loads.
const MobileSizeCheck = dynamic(() => import("@/components/size-check/MobileSizeCheck"), { loading: () => null });

type Props = {
  product: Product;
  relatedProducts: Product[];
};

/** The price stays in sight: on a short phone, the one under the photo is below this bar when the page opens. */
function BottomBar({ product, children }: { product: Product; children: ReactNode }) {
  return (
    <div className="purchase-bar fixed bottom-0 left-0 w-full flex flex-col gap-3 bg-background border-t border-surface-container px-4 pt-3 pb-6 z-50">
      <p aria-hidden="true" className="flex items-baseline justify-between gap-4 font-body-md text-body-md text-primary">
        <span className="truncate">{product.name}</span>
        <span className="flex shrink-0 items-baseline gap-2">
          {priceLabel(product.price, product.currency)}
          <OldPrice price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </span>
      </p>
      <div className="grid grid-flow-col auto-cols-fr gap-3">{children}</div>
    </div>
  );
}

export default function MobileProductDetail({ product, relatedProducts }: Props) {
  const opening = useOpening(product);
  const { sizes, askForSize } = useSizePrompt();
  const [colorState, setColorState] = useState({ productId: product.id, color: opening.color });
  const [chosenSize, setChosenSize] = useState(opening.size);

  const selectedColor = colorState.productId === product.id
    ? colorState.color
    : openingColor(product);
  const inStock = sizesInStock(product, selectedColor);
  const selectedSize = keepSize(inStock, chosenSize);
  const setSelectedColor = (color: string) => setColorState({ productId: product.id, color });

  const [pickedPhoto, setPickedPhoto] = useState(opening.photo);
  const photos = galleryPhotos(product);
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
    <main className="flex-grow pt-16 pb-32">
      <section>
        <ImageGallery
          key={product.id}
          images={photos.map((photo) => photo.src)}
          alt={product.name}
          index={photoIndex(photos, selectedColor, pickedPhoto)}
          sharedName={`photo-m-${product.id}`}
          cardPhoto={opening.cardPhoto}
          onIndexChange={showPhoto}
        />
      </section>
      <ProductInfo
        name={product.name}
        price={product.price}
        originalPrice={product.originalPrice}
        currency={product.currency}
        description={product.description ?? ""}
        details={product.details ?? []}
        soldOut={product.soldOut}
        isNew={product.isNew}
      />
      <section className="px-margin-mobile py-6 flex flex-col gap-6">
        <ColorSelector colors={product.colors} selectedColor={selectedColor} soldOut={soldOutColors(product)} onAim={(color) => loadPhoto(product.colorImages?.[color]?.[0])} onChange={chooseColor} />
        <div ref={sizes}>
          <SizeSelector sizes={product.sizes ?? []} inStock={inStock} selectedSize={selectedSize} onChange={setChosenSize} onSizeCheck={guide ? () => setSizeCheck("open") : undefined} />
        </div>
      </section>
      {!product.soldOut && (
        <section className="px-margin-mobile py-6 border-t border-surface-container">
          <QuickOrder
            product={product}
            color={selectedColor}
            size={selectedSize}
            image={cartImage}
            soldOut={choiceSoldOut}
            onSizeMissing={askForSize}
            placeSubmit={(submit) => (
              <BottomBar product={product}>
                {!blocked && addToCart}
                {submit}
              </BottomBar>
            )}
          />
        </section>
      )}
      <RelatedProducts relatedProducts={relatedProducts} />
      {product.soldOut && <BottomBar product={product}>{addToCart}</BottomBar>}
      {guide && sizeCheck !== "unused" && (
        <MobileSizeCheck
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
