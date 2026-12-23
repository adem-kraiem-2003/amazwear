"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { keepSize, openingColor, openingSize, sizesInStock, soldOutColors } from "@/lib/stock";
import { colorOf, galleryPhotos, photoIndex } from "@/lib/gallery";
import { scrollToTop } from "@/lib/scroll";
import "@/styles/mobile.css";
import ImageGallery from "./ImageGallery";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import AddToCartButton from "./AddToCartButton";
import ProductInfo from "./ProductInfo";
import RelatedProducts from "./RelatedProducts";

type Props = {
  product: Product;
  relatedProducts: Product[];
};

export default function MobileProductDetail({ product, relatedProducts }: Props) {
  const [colorState, setColorState] = useState({ productId: product.id, color: openingColor(product) });
  const [chosenSize, setChosenSize] = useState(() => openingSize(product));

  const selectedColor = colorState.productId === product.id
    ? colorState.color
    : openingColor(product);
  const inStock = sizesInStock(product, selectedColor);
  const selectedSize = keepSize(inStock, chosenSize);
  const setSelectedColor = (color: string) => setColorState({ productId: product.id, color });

  const [pickedPhoto, setPickedPhoto] = useState(0);
  const photos = galleryPhotos(product);
  const showPhoto = (index: number) => {
    setPickedPhoto(index);
    setSelectedColor(colorOf(photos[index], selectedColor));
  };

  const chooseColor = (color: string) => {
    setSelectedColor(color);
    scrollToTop();
  };

  const cartImage = product.colorImages?.[selectedColor]?.[0] ?? product.images[0];

  return (
    <main className="flex-grow pt-16 pb-24">
      <section className="w-full relative aspect-[4/5] bg-surface-container-lowest">
        <ImageGallery
          key={product.id}
          images={photos.map((photo) => photo.src)}
          alt={product.name}
          index={photoIndex(photos, selectedColor, pickedPhoto)}
          onIndexChange={showPhoto}
        />
      </section>
      <ProductInfo
        name={product.name}
        price={product.price}
        currency={product.currency}
        description={product.description ?? ""}
        details={product.details ?? []}
        soldOut={product.soldOut}
      />
      <section className="px-margin-mobile py-6 flex flex-col gap-6">
        <ColorSelector colors={product.colors} selectedColor={selectedColor} soldOut={soldOutColors(product)} onChange={chooseColor} />
        <SizeSelector sizes={product.sizes ?? []} inStock={inStock} selectedSize={selectedSize} onChange={setChosenSize} />
      </section>
      <RelatedProducts relatedProducts={relatedProducts} />
      <div className="fixed bottom-0 left-0 w-full bg-background/95 backdrop-blur-md border-t border-surface-container p-4 pb-6 z-50">
        <AddToCartButton
          productId={product.id}
          productName={product.name}
          productPrice={product.price}
          productImage={cartImage}
          selectedColor={selectedColor}
          selectedColorHex={product.colors.find((c) => c.name === selectedColor)?.hex}
          selectedSize={selectedSize}
          soldOut={product.soldOut || (Boolean(selectedColor) && inStock.length === 0)}
        />
      </div>
    </main>
  );
}
