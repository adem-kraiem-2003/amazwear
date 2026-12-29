"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import type { Product } from "@/lib/types";
import { colorsInStock, keepSize, openingColor, openingSize, sizesInStock, soldOutColors } from "@/lib/stock";
import { colorOf, galleryPhotos, photoIndex } from "@/lib/gallery";
import { loadPhoto } from "@/lib/image";
import { scrollToTop } from "@/lib/scroll";
import { usableGuide } from "@/lib/size-check";
import DesktopImageGallery from "./DesktopImageGallery";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import ShareButton from "./ShareButton";
import AddToCartButton from "./AddToCartButton";
import QuickOrder from "./QuickOrder";
import ProductBadge from "@/components/shared/ProductBadge";
import DesktopRelatedProducts from "./DesktopRelatedProducts";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { priceLabel } from "@/lib/price";
import OldPrice from "@/components/shared/OldPrice";

// `loading` gives the panel its own boundary: without it the whole page hides while the panel loads.
const DesktopSizeCheck = dynamic(() => import("@/components/size-check/DesktopSizeCheck"), { loading: () => null });

type Props = {
  product: Product;
  relatedProducts: Product[];
};

const accordionSections = [
  { id: "description", label: "Description" },
  { id: "shipping", label: "Shipping & Returns" },
];

const shippingContent = "Payment on delivery. Returns accepted within 30 days of delivery — items must be unworn and in original packaging.";

export default function DesktopProductDetail({ product, relatedProducts }: Props) {
  const [selectedColor, setSelectedColor] = useState(() => openingColor(product));
  const [chosenSize, setChosenSize] = useState(() => openingSize(product));
  const inStock = sizesInStock(product, selectedColor);
  const selectedSize = keepSize(inStock, chosenSize);
  const [pickedPhoto, setPickedPhoto] = useState(0);
  const [expanded, setExpanded] = useState<string[]>(["description"]);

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

  const toggle = (id: string) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const getContent = (id: string) => {
    if (id === "description") return product.description;
    if (id === "shipping") return shippingContent;
    return "";
  };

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
        <DesktopImageGallery images={photos.map((photo) => photo.src)} alt={product.name} selectedIndex={imageIndex} onSelect={showPhoto} />
        <div className="col-span-12 md:col-span-5 md:pl-12 lg:pl-16 relative">
          <div className="sticky top-32 flex flex-col pt-8 md:pt-0">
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
            <div className="mb-10">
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
                placeSubmit={(submit) => <div className="mb-8 pb-8 border-b border-outline-variant">{submit}</div>}
                belowFields={(submit) => <div className="space-y-3">{submit}{addToCart}</div>}
              />
            )}

            <div className="mt-8">
              {accordionSections.map((section, idx) => {
                const isOpen = expanded.includes(section.id);
                return (
                  <div
                    key={section.id}
                    className={`border-t border-outline-variant ${idx === accordionSections.length - 1 ? "border-b" : ""}`}
                  >
                    <button
                      onClick={() => toggle(section.id)}
                      className="w-full flex justify-between items-center py-4 text-left group"
                      aria-expanded={isOpen}
                    >
                      <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                        {section.label}
                      </span>
                      <m.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                        className="text-secondary"
                      >
                        <PhosphorIcon icon="add" className="group-hover:text-primary transition-colors duration-150" />
                      </m.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <m.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-4 text-secondary font-body-md text-body-md">
                            {getContent(section.id)}
                          </p>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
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
