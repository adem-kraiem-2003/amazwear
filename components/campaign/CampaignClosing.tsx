import { campaignImage } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import CampaignPicture from "./CampaignPicture";
import "./campaign.css";

export default function CampaignClosing({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const { closing } = campaign;
  if (!closing) return null;
  return (
    <section className={`campaign-closing campaign-closing--${format}`} aria-label={closing.line}>
      <CampaignPicture image={campaignImage(campaign, closing.asset)} format={format} sizes="100vw" />
      <h2>{closing.line}</h2>
    </section>
  );
}
