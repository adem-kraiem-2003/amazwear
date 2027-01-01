"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CampaignImage, CampaignMedia } from "@/campaigns/assets";
import type { PlazaFormat } from "@/components/plaza/shots";
import { useIsShown, usePlazaMode } from "@/components/plaza/use-plaza";
import { useMouseDrag } from "@/components/shared/use-mouse-drag";
import { whenDrawable } from "@/lib/photo-change";
import CampaignClip from "./CampaignClip";
import CampaignPicture from "./CampaignPicture";
import { showLook } from "./look-store";
import { WALL_END } from "./looks";
import { runLooks, type LooksStage } from "./looks-stage";
import "./looks.css";

const PEEK_WAITS_MS = 500;

type Props = {
  format: PlazaFormat;
  /** What the names below are, for someone who can't see the pictures. */
  title: string;
  first: { label: string; media: CampaignMedia };
  others: { label: string; image: CampaignImage }[];
};

/** The picture of the campaign, then the same person in other colours: a swipe draws a wall cut at 36° over the last one. */
export default function CampaignLooks({ format, title, first, others }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<LooksStage>(null);
  const group = useId();
  const isShown = useIsShown(format);
  const mode = usePlazaMode();
  const isStill = mode === "still";

  const [isOver, setIsOver] = useState(first.media.sources.length === 0);
  const [isTouched, setIsTouched] = useState(false);
  const [current, setCurrent] = useState(0);
  // The name that was pressed, until its picture has arrived.
  const [goal, setGoal] = useState<number | null>(null);

  const chosen = goal ?? current;
  const isAwake = isShown && (isOver || isTouched || isStill);
  const loaded = isTouched ? others.length : isAwake ? 1 : 0;
  const labels = [first.label, ...others.map(({ label }) => label)];
  const label = labels[chosen];

  const endClip = useCallback(() => setIsOver(true), []);
  const touch = () => setIsTouched(true);
  // The hand takes over from the name that was pressed.
  const letGo = () => setGoal(null);

  useMouseDrag(track, isShown);

  useEffect(() => {
    if (!isShown || !box.current || !track.current) return;
    const running = runLooks({
      track: track.current,
      layers: [...box.current.querySelectorAll<HTMLElement>("[data-look]")],
      wallEnd: box.current.querySelector<HTMLElement>("[data-wall-end]")!,
      isStill,
      onLook: (index) => {
        setCurrent(index);
        setGoal((asked) => (asked === index ? null : asked));
      },
    });
    stage.current = running;
    return () => {
      stage.current = null;
      running.stop();
    };
  }, [isShown, isStill]);

  useEffect(() => {
    if (goal === null) return;
    let isStale = false;
    const picture = box.current?.querySelector<HTMLImageElement>(`[data-look="${goal}"] img`);
    void whenDrawable(picture).then(() => {
      if (!isStale && !stage.current?.goTo(goal)) setGoal(null);
    });
    return () => {
      isStale = true;
    };
  }, [goal]);

  // Once, when the clip is over and the picture fills the screen, unless the visitor has already found the others.
  useEffect(() => {
    const hero = box.current?.closest<HTMLElement>("[data-beat]");
    if (!isAwake || isTouched || isStill || !hero) return;
    let timer = 0;
    const watcher = new MutationObserver(() => peekOnThePhoto());
    const peekOnThePhoto = () => {
      if (hero.dataset.beat !== "photo") return;
      watcher.disconnect();
      timer = window.setTimeout(() => stage.current?.peek(), PEEK_WAITS_MS);
    };
    void whenDrawable(box.current?.querySelector<HTMLImageElement>("[data-look] img")).then(() => {
      if (timer < 0) return;
      watcher.observe(hero, { attributeFilter: ["data-beat"] });
      peekOnThePhoto();
    });
    return () => {
      window.clearTimeout(timer);
      timer = -1;
      watcher.disconnect();
    };
  }, [isAwake, isTouched, isStill]);

  useEffect(() => {
    if (!isShown || !isTouched) return;
    showLook(label);
    return () => showLook(null);
  }, [isShown, isTouched, label]);

  return (
    <div ref={box} className="campaign-looks" data-awake={isAwake ? "" : undefined} data-shown={current}>
      <div className="campaign-look-first" aria-hidden={chosen !== 0}>
        <CampaignClip clip={first.media} format={format} sizes="100vw" isPaused={current !== 0} onOver={endClip} />
      </div>
      {others.map(({ label: name, image }, i) => (
        <div key={name} data-look={i + 1} className="campaign-look" aria-hidden={chosen !== i + 1}>
          {i < loaded && <CampaignPicture image={image} format={format} sizes="100vw" loading="eager" />}
        </div>
      ))}
      <div data-wall-end className="campaign-wall-end" style={isAwake ? { backgroundImage: `url("${WALL_END.src}")` } : undefined} />

      <div ref={track} className="campaign-looks-track" aria-hidden="true" tabIndex={-1} onPointerDown={letGo} onWheel={letGo} onScroll={touch}>
        {labels.map((name) => (
          <span key={name} />
        ))}
      </div>

      <fieldset className="campaign-looks-names" onPointerEnter={touch} onFocus={touch}>
        <legend className="sr-only">{title}</legend>
        {labels.map((name, i) => (
          <label key={name}>
            <input type="radio" name={group} value={name} checked={i === chosen} onChange={() => setGoal(i)} className="sr-only" />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
