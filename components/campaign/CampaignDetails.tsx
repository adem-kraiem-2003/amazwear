import Link from "next/link";
import { campaignImage } from "@/campaigns/assets";
import type { Campaign, CampaignLink } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import { priceLabel } from "@/lib/price";
import type { Product } from "@/lib/types";
import CampaignPicture from "./CampaignPicture";
import CloseUpStage from "./CloseUpStage";
import { campaignColours } from "./colours";
import "./details.css";

// The camera gets much closer than the size the photo is laid at: it needs all its pixels from the start.
const ALL_ITS_PIXELS = "100rem";
const LAST_SIZES: Record<PlazaFormat, string> = { mobile: "85vw", desktop: "83vw" };

type OfferProps = { link: CampaignLink; products: Product[]; stops: number[] };

/** The garment that is shown, with the name and the price it has in the shop today. */
function Offer({ link, products, stops }: OfferProps) {
  const product = products.find(({ id }) => `/product/${id}` === link.href);
  return (
    <div className="campaign-details-offer" data-at={stops.join(" ")}>
      {product && (
        <p>
          <span>{product.name}</span>
          <span>{product.soldOut ? "Sold out" : priceLabel(product.price, product.currency)}</span>
        </p>
      )}
      <Link href={link.href} className="campaign-link cut-fill">
        {link.label}
      </Link>
    </div>
  );
}

type Props = { campaign: Campaign; products: Product[]; format: PlazaFormat };

/** A garment seen whole, then the camera goes down to its details, and a photo of another one is cut over it. */
export default function CampaignDetails({ campaign, products, format }: Props) {
  const { details } = campaign;
  if (!details) return null;
  const { title, text, garment, last } = details;
  const lastStop = garment.stops.length + 1;
  const pictureOf = (asset: string, sizes: string) => <CampaignPicture image={campaignImage(campaign, asset)} format={format} sizes={sizes} />;
  return (
    <CloseUpStage
      format={format}
      places={garment.stops.map(({ place }) => place)}
      journeys={lastStop - (last ? 0 : 1)}
      style={campaignColours(campaign)}
      labelledBy={`campaign-details-${format}`}
    >
      <div className="campaign-details-view" data-immersive="bare">
        <div className="campaign-details-garment">
          {pictureOf(garment.asset, ALL_ITS_PIXELS)}
          {garment.closeUps.map(({ asset, x, y, width }) => (
            <div key={asset} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${width * 100}%` }}>
              {pictureOf(asset, ALL_ITS_PIXELS)}
            </div>
          ))}
        </div>
        {last && <div className="campaign-details-last">{pictureOf(last.asset, LAST_SIZES[format])}</div>}
      </div>
      <div className="campaign-details-words">
        <div>
          <div data-at="0">
            <h2 id={`campaign-details-${format}`}>{title}</h2>
            <p className="campaign-details-text">{text}</p>
          </div>
          {garment.stops.map(({ line }, i) => (
            <p key={line} data-at={i + 1} className="campaign-details-line">
              {line}
            </p>
          ))}
          <Offer link={garment.link} products={products} stops={[0, ...garment.stops.map((_, i) => i + 1)]} />
        </div>
        {last && (
          <div>
            <p data-at={lastStop} className="campaign-details-line">
              {last.line}
            </p>
            <Offer link={last.link} products={products} stops={[lastStop]} />
          </div>
        )}
      </div>
    </CloseUpStage>
  );
}
