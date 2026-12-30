import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/api";
import { COLLECTION_PATH, FILM_PATH, HOME_PATH } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts().catch(() => []);
  const paths = [FILM_PATH, HOME_PATH, COLLECTION_PATH, ...products.map((p) => `/product/${p.id}`)];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
