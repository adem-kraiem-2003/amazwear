"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CampaignMedia } from "@/campaigns/assets";
import type { PlazaFormat } from "@/components/plaza/shots";
import { useIsShown, usePlazaMode } from "@/components/plaza/use-plaza";
import CampaignPicture from "./CampaignPicture";

const HALF_VISIBLE = 0.4;

type Props = {
  clip: CampaignMedia;
  format: PlazaFormat;
  sizes: string;
  /** Something else is over it. */
  isPaused?: boolean;
  onOver?: () => void;
};

/** Plays once, without sound, when it comes on screen, then stays on its last picture: the still under it. */
export default function CampaignClip({ clip, format, sizes, isPaused = false, onOver }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [isOver, setIsOver] = useState(false);
  const mode = usePlazaMode();
  const canPlay = useIsShown(format) && mode === "live" && clip.sources.length > 0 && !isOver;

  const end = useCallback(() => {
    setIsOver(true);
    onOver?.();
  }, [onOver]);

  useEffect(() => {
    const element = video.current;
    if (!canPlay || !element) return;
    if (isPaused) return element.pause();
    const watcher = new IntersectionObserver(
      ([entry]) => {
        // Refused by a phone that saves its battery: the still stays.
        if (entry.isIntersecting) void element.play().catch(end);
        else element.pause();
      },
      { threshold: HALF_VISIBLE },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [canPlay, isPaused, end]);

  return (
    <>
      <CampaignPicture image={clip.still} format={format} sizes={sizes} />
      {canPlay && (
        <video ref={video} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1} onEnded={end} onError={end}>
          {clip.sources.map((source) => (
            <source key={source.src} {...source} />
          ))}
        </video>
      )}
    </>
  );
}
