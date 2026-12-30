"use client";

import Link from "next/link";
import { useCallback, useRef } from "react";
import { BRAND } from "@/brand/brand";
import { clockLabel, dialHour, isNight } from "@/lib/sun";
import { COLLECTION_PATH } from "@/lib/routes";
import PlazaPlan, { FIRST_HOUR } from "./PlazaPlan";
import { plazaHour, usePlazaHour } from "./hour-store";
import type { Shot } from "./camera";
import { rise, type PlazaFormat } from "./shots";
import { useIsShown, usePlaza, usePlazaMode } from "./use-plaza";
import "./plaza.css";

/** The same plaza twelve hours later: the same shadows, in negative. */
export default function PlazaFinale({ format }: { format: PlazaFormat }) {
  const host = useRef<HTMLDivElement>(null);
  const plan = useRef<SVGSVGElement>(null);
  const mode = usePlazaMode();
  const isShown = useIsShown(format);
  const hour = usePlazaHour();

  const sceneOf = useCallback(
    (element: HTMLElement) =>
      plan.current && {
        host: element,
        plan: plan.current,
        planAt: 1,
        shots: (last: Shot) => rise(format, last),
        progress: () => {
          const { top, height } = element.getBoundingClientRect();
          return Math.min(1, Math.max(0, (window.innerHeight - top) / Math.min(height, window.innerHeight)));
        },
        hour: () => dialHour(plazaHour()),
        isNegative: () => !isNight(plazaHour()),
        firstHour: dialHour(plazaHour()),
      },
    [format],
  );
  usePlaza(host, isShown && mode === "live", sceneOf);

  return (
    <section className={`plaza-finale plaza-finale--${format}`} data-immersive="bare" aria-label="RYVO, twelve hours from now">
      <PlazaPlan ref={plan} id={`plaza-finale-${format}`} hour={hour ?? FIRST_HOUR} />
      <div ref={host} className="plaza-canvas" aria-hidden="true" />
      <div className="plaza-farewell">
        <h2>
          <span className="at-day">{BRAND.finale.day}</span>
          <span className="at-night">{BRAND.finale.night}</span>
        </h2>
        <p className="tabular-nums">{hour === null ? " " : `It is ${clockLabel(hour)} in ${BRAND.place}. The shop is open.`}</p>
        <Link href={COLLECTION_PATH} className="plaza-shop cut-fill">
          {BRAND.shopLabel}
        </Link>
      </div>
    </section>
  );
}
