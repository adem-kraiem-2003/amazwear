import { campaignImage, campaignMedia } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import type { Product } from "@/lib/types";
import CampaignClip from "./CampaignClip";
import CampaignLooks from "./CampaignLooks";
import CampaignPicture from "./CampaignPicture";
import CampaignWords from "./CampaignWords";
import { campaignColours } from "./colours";
import "./campaign.css";

type Props = { campaign: Campaign; products: Product[]; format: PlazaFormat };

/** The picture the plaza leads to. On a computer its words lie over it; on a phone they follow it (CampaignWords). */
export default function CampaignHero({ campaign, products, format }: Props) {
  const { hero } = campaign;
  const media = campaignMedia(campaign, hero.media[format]);
  return (
    <div className={`campaign-hero campaign-hero--${format}`} style={campaignColours(campaign)} data-immersive="bare">
      <div className="campaign-hero-media">
        {hero.looks ? (
          <CampaignLooks
            format={format}
            title={hero.looks.title}
            first={{ label: hero.looks.first, media }}
            others={hero.looks.others.map(({ label, pictures }) => ({ label, image: campaignImage(campaign, pictures[format]) }))}
          />
        ) : media.sources.length > 0 ? (
          <CampaignClip clip={media} format={format} sizes="100vw" />
        ) : (
          <CampaignPicture image={media.still} format={format} sizes="100vw" />
        )}
      </div>
      {format === "desktop" && <CampaignWords campaign={campaign} products={products} format={format} />}
    </div>
  );
}
