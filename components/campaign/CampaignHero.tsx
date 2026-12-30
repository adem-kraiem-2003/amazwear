import { campaignMedia } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import CampaignClip from "./CampaignClip";
import CampaignPicture from "./CampaignPicture";
import CampaignWords from "./CampaignWords";
import { campaignColours } from "./colours";
import "./campaign.css";

/** The picture the plaza leads to. On a computer its words lie over it; on a phone they follow it (CampaignWords). */
export default function CampaignHero({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const media = campaignMedia(campaign, campaign.hero.media[format]);
  return (
    <div className={`campaign-hero campaign-hero--${format}`} style={campaignColours(campaign)} data-immersive="bare">
      <div className="campaign-hero-media">
        {media.sources.length > 0 ? (
          <CampaignClip clip={media} format={format} sizes="100vw" />
        ) : (
          <CampaignPicture image={media.still} format={format} sizes="100vw" />
        )}
      </div>
      {format === "desktop" && <CampaignWords campaign={campaign} format={format} />}
    </div>
  );
}
