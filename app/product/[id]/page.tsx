import MobileHeader from "@/components/layout/MobileHeader";
import DesktopHeader from "@/components/layout/DesktopHeader";
import DesktopFooter from "@/components/layout/DesktopFooter";
import MotionFeatures from "@/components/shared/MotionFeatures";
import MobileProductDetail from "@/components/product/MobileProductDetail";
import DesktopProductDetail from "@/components/product/DesktopProductDetail";
import { ApiError, getProduct, getProducts, getProductsBySlugs } from "@/lib/api";
import type { Product } from "@/lib/types";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "@/styles/mobile.css";
import "@/styles/desktop.css";

type Props = {
  params: Promise<{ id: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const products = await getProducts();
    return products.map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  if (!product) return { title: "Product" };

  const description = product.description || SITE_DESCRIPTION;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: product.name,
      description,
      siteName: SITE_NAME,
      type: "website",
      url: `/product/${product.id}`,
      ...(product.images[0] && { images: [{ url: product.images[0], alt: product.name }] }),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  let product: Product;
  try {
    product = await getProduct(id);
  } catch (error) {
    // Only an unknown product is a 404: a server failure shows the error page, which offers to retry.
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const relatedProducts = product.relatedIds?.length
    ? await getProductsBySlugs(product.relatedIds)
    : [];

  return (
    <MotionFeatures>
      <div className="block lg:hidden">
        <MobileHeader />
        <MobileProductDetail product={product} relatedProducts={relatedProducts} />
      </div>
      <div className="hidden lg:block">
        <DesktopHeader />
        <DesktopProductDetail product={product} relatedProducts={relatedProducts} />
        <DesktopFooter />
      </div>
    </MotionFeatures>
  );
}
