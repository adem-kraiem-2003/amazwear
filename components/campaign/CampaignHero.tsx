import Link from "next/link";
import { campaignClip } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import CampaignClip from "./CampaignClip";
import "./campaign.css";

export default function CampaignHero({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const { title, message, hero, palette } = campaign;
  return (
    <section
      className={`campaign-hero campaign-hero--${format}`}
      style={{ "--campaign-ground": palette.ground, "--campaign-ink": palette.ink } as React.CSSProperties}
      data-immersive="bare"
      aria-label={title}
    >
      <div className="campaign-hero-media">
        <CampaignClip clip={campaignClip(campaign, hero.media[format])} format={format} sizes="100vw" />
      </div>
      <div className="campaign-hero-words">
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={hero.link.href} className="campaign-link cut-fill">
            {hero.link.label}
          </Link>
          {hero.film && (
            <Link href={hero.film.href} className="hit-44 underline underline-offset-4">
              {hero.film.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
