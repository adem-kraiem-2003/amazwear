import Link from "next/link";
import { campaignImage } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import CampaignPicture from "./CampaignPicture";
import { campaignColours } from "./colours";
import "./campaign.css";

const SIZES: Record<PlazaFormat, readonly string[]> = {
  mobile: ["100vw", "54vw", "78vw"],
  desktop: ["52vw", "17vw", "24vw"],
};

/** Photos of the garments themselves: a large one, a narrow one and a wide one, each leading to what it shows. */
export default function CampaignDetails({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const { details } = campaign;
  if (!details) return null;
  return (
    <section
      className={`campaign-details campaign-details--${format}`}
      style={campaignColours(campaign)}
      aria-labelledby={`campaign-details-${format}`}
    >
      <h2 id={`campaign-details-${format}`}>{details.title}</h2>
      {details.photos.map(({ asset, line, href }, i) => (
        <figure key={asset}>
          <Link href={href}>
            <CampaignPicture image={campaignImage(campaign, asset)} format={format} sizes={SIZES[format][i]} />
            <figcaption className="underline-offset-4">{line}</figcaption>
          </Link>
        </figure>
      ))}
    </section>
  );
}
