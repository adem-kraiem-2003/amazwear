import Link from "next/link";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import { campaignColours } from "./colours";
import "./campaign.css";

export default function CampaignWords({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const { title, message, hero } = campaign;
  return (
    <section
      className={`campaign-words campaign-words--${format}`}
      style={campaignColours(campaign)}
      data-immersive={format === "mobile" ? "bare" : undefined}
      aria-label={title}
    >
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
    </section>
  );
}
