import { Suspense } from "react";
import type { Metadata } from "next";
import MobileHeader from "@/components/layout/MobileHeader";
import DesktopFooter from "@/components/layout/DesktopFooter";
import MobileCatalogue from "@/components/catalogue/MobileCatalogue";
import DesktopCatalogue from "@/components/catalogue/DesktopCatalogue";
import AddressWatch from "@/components/catalogue/AddressWatch";
import { getProducts, getCategories } from "@/lib/api";
import "@/styles/mobile.css";
import "@/styles/desktop.css";

export const metadata: Metadata = {
  title: "Collection",
  description: "The RYVO hoodie collection.",
  alternates: { canonical: "/collection" },
};

export default async function CollectionPage() {
  const [products, categories] = await Promise.all([
    getProducts().catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <>
      <Suspense fallback={null}>
        <AddressWatch />
      </Suspense>
      <div className="block lg:hidden">
        <MobileHeader />
        <div className="pt-16 pb-24">
          <MobileCatalogue products={products} categories={categories} />
        </div>
      </div>
      <div className="hidden lg:block">
        <DesktopCatalogue products={products} categories={categories} />
        <DesktopFooter />
      </div>
    </>
  );
}
