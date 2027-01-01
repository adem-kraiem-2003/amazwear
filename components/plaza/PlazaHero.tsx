"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { BRAND } from "@/brand/brand";
import { dialHour, isNight } from "@/lib/sun";
import { COLLECTION_PATH } from "@/lib/routes";
import HourSlider from "./HourSlider";
import PlazaPlan, { FIRST_HOUR } from "./PlazaPlan";
import { plazaHour, usePlazaHour } from "./hour-store";
import type { Shot } from "./camera";
import { doorPicture, watchDoorPicture } from "./door-picture";
import { AT_THE_DOOR, descent, type PlazaFormat, type StageSize } from "./shots";
import { useIsShown, usePlaza, usePlazaMode } from "./use-plaza";
import "./plaza.css";

// At four, the shadow of the blade lies on a ray of the star, and its side towards us is black.
const BLADE_HOUR = 16;
const PLAN_LEAVES = 0.05;
// The light sweeps the ground while the camera goes round the blade, and both have stopped before the words come (shots.ts).
const LIGHT_MOVES = { from: 0.36, to: 0.52 };
const BLADE = { from: 0.555, to: 0.71 };
const DOOR_OPENS = { from: 0.57, to: 0.66 };
// The camera stands in front of the door: the page's own picture comes, with its words.
const PHOTO = AT_THE_DOOR;

const share = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

// It starts and ends gently, and follows the hand both ways.
function doorOpening(progress: number): number {
  const way = share(progress, DOOR_OPENS.from, DOOR_OPENS.to);
  return way * way * (3 - 2 * way);
}

function beatAt(progress: number): string {
  if (progress < PLAN_LEAVES) return "plan";
  if (progress >= BLADE.from && progress < BLADE.to) return "blade";
  if (progress >= PHOTO) return "photo";
  return progress >= BLADE.to ? "dive" : "way";
}

type Props = {
  format: PlazaFormat;
  /** The picture the descent ends on. Without it, it ends in the shade of the blade. */
  door?: ReactNode;
};

export default function PlazaHero({ format, door }: Props) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const plan = useRef<SVGSVGElement>(null);
  const frame = useRef<HTMLDivElement>(null);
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
    // Until then it waits below the stage, and the 3D shows it on the wall.
    if (frame.current) frame.current.style.transform = at < PHOTO ? "" : "none";
  }, []);

  // A link of the picture can be reached with the keyboard before the camera gets there.
  const goToThePhoto = () => {
    if (mode === "live" && section.current?.dataset.beat !== "photo") section.current?.scrollIntoView({ block: "end" });
  };

  const hasDoor = Boolean(door);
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
        door: hasDoor
          ? {
              picture: () => frame.current && doorPicture(frame.current),
              open: doorOpening,
              watch: (onChange: () => void) => (frame.current ? watchDoorPicture(frame.current, onChange) : () => {}),
            }
          : undefined,
      },
    [follow, format, hasDoor, progress],
  );
  usePlaza(host, isShown && mode === "live", sceneOf);

  // Outside the stage the picture of the door is not "near the screen" for the browser, which would only load it as it opens.
  useEffect(() => {
    if (!isShown) return;
    const load = () => {
      frame.current?.querySelectorAll("img").forEach((image) => (image.loading = "eager"));
      frame.current?.querySelectorAll("video").forEach((video) => (video.preload = "auto"));
    };
    if (window.scrollY > 0) return load();
    window.addEventListener("scroll", load, { once: true, passive: true });
    return () => window.removeEventListener("scroll", load);
  }, [isShown]);

  // The words follow the scroll even when the picture is not there yet, or never comes.
  useEffect(() => {
    if (!isShown) return;
    const update = () => {
      if (host.current?.dataset.drawn === undefined) follow(progress());
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [follow, isShown, progress]);

  return (
    <section
      ref={section}
      className={`plaza-hero plaza-hero--${format}`}
      data-beat="plan"
      data-door={door ? "" : undefined}
      data-immersive=""
      aria-label={BRAND.name}
    >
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

        <div className="plaza-angle">
          <h2>{BRAND.angle}</h2>
          <p>{BRAND.angleText}</p>
        </div>
        {door && (
          <div ref={frame} className="plaza-door" onFocus={goToThePhoto}>
            {door}
          </div>
        )}
      </div>
    </section>
  );
}
