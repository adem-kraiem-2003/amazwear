import Link from "next/link";
import DesktopProductCard from "@/components/catalogue/DesktopProductCard";
import ProductCard from "@/components/catalogue/ProductCard";
import type { PlazaFormat } from "@/components/plaza/shots";
import FadeInSection from "@/components/shared/FadeInSection";
import { OUTLINE_BUTTON } from "@/components/shared/button-looks";
import { collectionPath } from "@/lib/routes";
import type { Category, Product } from "@/lib/types";
import "./home.css";

const MOST_COLUMNS = 3;

type Props = {
  products: Product[];
  categories: Category[];
  format: PlazaFormat;
};

/** What the shop sells today. Nothing here is written by hand: with no product to show, the section is not there. */
export default function HomeProducts({ products, categories, format }: Props) {
  if (products.length === 0) return null;
  const columns = Math.min(products.length, MOST_COLUMNS);
  return (
    <section
      className={`home-products home-products--${format}`}
      style={{ "--columns": columns } as React.CSSProperties}
      aria-labelledby={`home-products-${format}`}
    >
      <div className="home-products-head">
        <h2 id={`home-products-${format}`}>In the shop</h2>
        <nav aria-label="Categories" className="flex flex-wrap gap-x-6 gap-y-3">
          {categories.length > 1 &&
            categories.map(({ id, name }) => (
              <Link key={id} href={collectionPath(id)} className="hit-44 underline-offset-4 hover:underline">
                {name}
              </Link>
            ))}
          <Link href={collectionPath()} className="hit-44 underline underline-offset-4">
            See all
          </Link>
        </nav>
      </div>
      <div className="home-products-list" data-columns={columns}>
        {products.map((product) => (
          <FadeInSection key={product.id}>
            {format === "mobile" ? (
              <ProductCard product={product} />
            ) : (
              <article className="group flex flex-col gap-4">
                <DesktopProductCard product={product} />
              </article>
            )}
          </FadeInSection>
        ))}
      </div>
      <Link href={collectionPath()} className={`home-products-all ${OUTLINE_BUTTON}`}>
        See all
      </Link>
    </section>
  );
}
