"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { campaignImage } from "@/campaigns/assets";
import type { Campaign } from "@/campaigns/types";
import type { PlazaFormat } from "@/components/plaza/shots";
import { useIsShown, usePlazaMode } from "@/components/plaza/use-plaza";
import CampaignPicture from "./CampaignPicture";
import { cutShare, cutShape } from "./cut";
import "./campaign.css";

const SIZES: Record<PlazaFormat, string> = { mobile: "100vw", desktop: "56vw" };

/** Photos taken from the same place: the scroll pulls each one over the last, behind an edge with the logo's slant. */
export default function CampaignSequence({ campaign, format }: { campaign: Campaign; format: PlazaFormat }) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const isShown = useIsShown(format);
  const isLive = usePlazaMode() === "live" && isShown;

  useEffect(() => {
    const [box, stack] = [section.current, frame.current];
    if (!isLive || !box || !stack) return;
    const layers = [...stack.children] as HTMLElement[];
    let request = 0;

    const draw = () => {
      request = 0;
      const { top, height } = box.getBoundingClientRect();
      const { clientWidth, clientHeight } = stack;
      const progress = -top / (height - window.innerHeight);
      const shares = [1, ...layers.slice(1).map((_, i) => cutShare(progress, i, layers.length - 1))];
      const current = shares.findLastIndex((share) => share > 0.5);
      layers.forEach((layer, i) => {
        layer.toggleAttribute("data-current", i === current);
        if (i > 0) (layer.firstElementChild as HTMLElement).style.clipPath = cutShape(shares[i], clientWidth, clientHeight);
      });
    };
    const update = () => {
      request ||= requestAnimationFrame(draw);
    };
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener("scroll", update, { passive: true });
      else window.removeEventListener("scroll", update);
      update();
    });

    watcher.observe(box);
    window.addEventListener("resize", update);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      layers.forEach((layer) => (layer.firstElementChild as HTMLElement).style.removeProperty("clip-path"));
    };
  }, [isLive]);

  const { sequence } = campaign;
  if (!sequence) return null;
  return (
    <section
      ref={section}
      className={`campaign-sequence campaign-sequence--${format}`}
      style={{ "--steps": sequence.steps.length - 1 } as React.CSSProperties}
      aria-label={sequence.title}
      data-immersive="hidden"
    >
      <div className="campaign-sequence-stage">
        <div className="campaign-sequence-words">
          <h2>{sequence.title}</h2>
          <p>{sequence.text}</p>
          <Link href={sequence.link.href} className="campaign-link cut-fill">
            {sequence.link.label}
          </Link>
        </div>
        <div ref={frame} className="campaign-sequence-frame">
          {sequence.steps.map(({ asset, label }) => (
            <figure key={asset}>
              <CampaignPicture image={campaignImage(campaign, asset)} format={format} sizes={SIZES[format]} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
