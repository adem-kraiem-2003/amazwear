import Link from "next/link";
import { LOOK, type Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import type { Product } from "@/lib/types";
import { LookLink, LookName } from "./LookWords";
import { campaignColours } from "./colours";
import "./campaign.css";

type Props = { campaign: Campaign; products: Product[]; format: PlazaFormat };

export default function CampaignWords({ campaign, products, format }: Props) {
  const { title, message, hero } = campaign;
  const [before, after] = message.split(LOOK);
  const product = products.find(({ id }) => `/product/${id}` === hero.link.href);
  const photos = Object.fromEntries(Object.entries(product?.colorImages ?? {}).map(([color, [photo]]) => [color, photo]));
  return (
    <section
      className={`campaign-words campaign-words--${format}`}
      style={format === "mobile" ? campaignColours(campaign) : undefined}
      data-immersive={format === "mobile" ? "bare" : undefined}
      aria-label={title}
    >
      <h2>{title}</h2>
      <p>
        {before}
        {hero.looks && after !== undefined && <LookName first={hero.looks.first} />}
        {after}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {product ? (
          <LookLink href={hero.link.href} product={{ id: product.id, photos }} className="campaign-link cut-fill">
            {hero.link.label}
          </LookLink>
        ) : (
          <Link href={hero.link.href} className="campaign-link cut-fill">
            {hero.link.label}
          </Link>
        )}
        {hero.film && (
          <Link href={hero.film.href} className="hit-44 underline underline-offset-4">
            {hero.film.label}
          </Link>
        )}
      </div>
    </section>
  );
}
