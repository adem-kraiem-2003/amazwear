"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { BRAND } from "@/brand/brand";
import { dialHour, isNight } from "@/lib/sun";
import { COLLECTION_PATH } from "@/lib/routes";
import HourSlider from "./HourSlider";
import PlazaPlan, { FIRST_HOUR } from "./PlazaPlan";
import { plazaHour, usePlazaHour } from "./hour-store";
import type { Shot } from "./camera";
import { descent, type PlazaFormat, type StageSize } from "./shots";
import { useIsShown, usePlaza, usePlazaMode } from "./use-plaza";
import "./plaza.css";

// At four, the shadow of the blade lies on a ray of the star, and its side towards us is black.
const BLADE_HOUR = 16;
const LIGHT_MOVES = { from: 0.18, to: 0.72 };
const PLAN_LEAVES = 0.06;
const WALLS = { from: 0.4, to: 0.6 };
const BLADE = { from: 0.7, to: 0.91 };
const IN_THE_SHADE = 0.965;

const share = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

function beatAt(progress: number): string {
  if (progress < PLAN_LEAVES) return "plan";
  if (progress >= WALLS.from && progress < WALLS.to) return "walls";
  if (progress >= BLADE.from && progress < BLADE.to) return "blade";
  return progress >= IN_THE_SHADE ? "shade" : "way";
}

export default function PlazaHero({ format }: { format: PlazaFormat }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const plan = useRef<SVGSVGElement>(null);
  const mode = usePlazaMode();
  const isShown = useIsShown(format);
  const hour = usePlazaHour();

  const progress = useCallback(() => {
    if (!section.current || !stage.current) return 0;
    const box = section.current.getBoundingClientRect();
    const travel = box.height - stage.current.offsetHeight;
    return travel > 0 ? share(-box.top, 0, travel) : 0;
  }, []);

  const follow = useCallback((at: number) => {
    const beat = beatAt(at);
    if (section.current && section.current.dataset.beat !== beat) section.current.dataset.beat = beat;
  }, []);

  const sceneOf = useCallback(
    (element: HTMLElement) =>
      plan.current && {
        host: element,
        plan: plan.current,
        planAt: 0,
        shots: (first: Shot, size: StageSize) => descent(format, first, size),
        progress,
        hour: (at: number) => {
          const now = dialHour(plazaHour());
          return now + (BLADE_HOUR - now) * share(at, LIGHT_MOVES.from, LIGHT_MOVES.to);
        },
        isNegative: () => isNight(plazaHour()),
        firstHour: FIRST_HOUR,
        onProgress: follow,
      },
    [follow, format, progress],
  );
  usePlaza(host, isShown && mode === "live", sceneOf);

  // The words follow the scroll even when the picture is not there yet, or never comes.
  useEffect(() => {
    if (!isShown) return;
    const update = () => follow(progress());
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [follow, isShown, progress]);

  return (
    <section ref={section} className={`plaza-hero plaza-hero--${format}`} data-beat="plan" data-immersive="" aria-label={BRAND.name}>
      <div ref={stage} className="plaza-stage">
        <PlazaPlan ref={plan} id={`plaza-shadow-${format}`} hour={mode === "still" && hour !== null ? hour : FIRST_HOUR} />
        <div ref={host} className="plaza-canvas" aria-hidden="true" />

        <div className="plaza-words">
          <div className="plaza-title">
            <h1>{BRAND.hero.title}</h1>
            <p>{BRAND.hero.lead}</p>
          </div>
          <HourSlider id={`plaza-hour-${format}`} />
          <Link href={COLLECTION_PATH} className="plaza-shop cut-fill">
            {BRAND.shopLabel}
          </Link>
        </div>

        <h2 className="plaza-walls">
          {BRAND.walls.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h2>
        <div className="plaza-angle">
          <h2>{BRAND.angle}</h2>
          <ul>
            {BRAND.angleFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
