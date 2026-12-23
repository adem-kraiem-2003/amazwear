"use client";

import { useEffect, useRef, useSyncExternalStore, type AnimationEvent } from "react";
import { usePathname } from "next/navigation";
import RyvoLayer from "./RyvoLayer";
import { RYVO_STAR, RYVO_VIEWBOX } from "./ryvo-logo-data";
import { finishIntro, runIntro } from "./intro-controller";
import { INTRO_PATHS } from "./intro-boot";
import "./intro.css";

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-intro"],
  });
  return () => observer.disconnect();
}

const isPlaying = (): boolean => document.documentElement.dataset.intro === "play";
const isPlayingOnServer = (): boolean => true;

function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>): void {
  if (event.animationName === "ryvo-panel-right") finishIntro();
}

export default function BrandIntro() {
  const playing = useSyncExternalStore(subscribe, isPlaying, isPlayingOnServer);
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playing || !rootRef.current) return;
    return runIntro(rootRef.current);
  }, [playing]);

  useEffect(() => {
    if (!INTRO_PATHS.includes(pathname)) finishIntro();
  }, [pathname]);

  if (!playing) return null;

  return (
    <div ref={rootRef} className="ryvo-intro" aria-hidden="true" onAnimationEnd={handleAnimationEnd}>
      <div className="ryvo-veil" />
      <div className="ryvo-panel ryvo-panel--left">
        <div className="ryvo-lockup">
          <RyvoLayer className="ryvo-letters ryvo-letters--left" shapes={["r-body", "r-foot", "y"]} />
        </div>
      </div>
      <div className="ryvo-panel ryvo-panel--right">
        <div className="ryvo-lockup">
          <RyvoLayer className="ryvo-letters ryvo-letters--right" shapes={["v", "o"]} />
        </div>
      </div>
      <div className="ryvo-lockup ryvo-star">
        <RyvoLayer className="ryvo-rays ryvo-rays--vertical" shapes={["ray-n", "ray-s"]} />
        <RyvoLayer className="ryvo-rays ryvo-rays--horizontal" shapes={["ray-e", "ray-w"]} />
        <RyvoLayer className="ryvo-rays ryvo-rays--diagonal" shapes={["ray-ne", "ray-se", "ray-sw", "ray-nw"]} />
        <svg
          className="ryvo-layer ryvo-flash"
          viewBox={`0 0 ${RYVO_VIEWBOX.width} ${RYVO_VIEWBOX.height}`}
          aria-hidden="true"
          focusable="false"
        >
          <circle className="ryvo-shock" cx={RYVO_STAR.cx} cy={RYVO_STAR.cy} r={RYVO_STAR.coreRadius} />
          <circle className="ryvo-spark" cx={RYVO_STAR.cx} cy={RYVO_STAR.cy} r={2.8} />
        </svg>
      </div>
      <div className="ryvo-streak" />
      <div className="ryvo-seam" />
    </div>
  );
}
