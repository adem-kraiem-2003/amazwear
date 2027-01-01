"use client";

import { useEffect, useRef, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import type { PlazaFormat } from "@/components/plaza/shots";
import { useIsShown, usePlazaMode } from "@/components/plaza/use-plaza";
import type { Place } from "./camera";
import { followScroll, stopsOf } from "./close-up";

type Props = {
  format: PlazaFormat;
  places: Place[];
  /** How many times the camera moves: once to each place, and once more for the last photo. */
  journeys: number;
  style: CSSProperties;
  labelledBy: string;
  children: ReactNode;
};

/** The scroll takes the camera from the whole garment to its details, one stop after the other. */
export default function CloseUpStage({ format, places, journeys, style, labelledBy, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const isShown = useIsShown(format);
  const isLive = usePlazaMode() === "live" && isShown;

  useEffect(() => {
    if (isLive && section.current) return followScroll(section.current, format, places);
  }, [isLive, format, places]);

  /** A link reached with the keyboard can belong to a garment that is not on screen: the page goes to it. */
  const goToItsStop = ({ target }: FocusEvent<HTMLElement>) => {
    const box = section.current;
    const word = target.closest<HTMLElement>("[data-at]");
    if (!isLive || !box || !word || word.hasAttribute("data-current")) return;
    const { top, height } = box.getBoundingClientRect();
    const stops = stopsOf(word);
    const nearest = top > 0 ? stops[0] : stops.at(-1)!;
    const way = height - (box.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({ top: window.scrollY + top + (nearest / journeys) * way, behavior: "instant" });
  };

  return (
    <section
      ref={section}
      className={`campaign-details campaign-details--${format}`}
      data-ground=""
      style={{ ...style, "--journeys": journeys } as CSSProperties}
      aria-labelledby={labelledBy}
      onFocus={goToItsStop}
    >
      <div className="campaign-details-stage">{children}</div>
    </section>
  );
}
