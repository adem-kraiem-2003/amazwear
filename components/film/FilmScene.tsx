"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { glideTo } from "@/lib/scroll";
import { END_CARD, FILM, type FilmFormat } from "./film-manifest";
import { useIsDesktop, useSectionProgress } from "./film-hooks";
import { setFilmMode, useFilmMode } from "./film-mode";
import FilmCanvas from "./FilmCanvas";
import FilmEndCard from "./FilmEndCard";
import FilmOverlay from "./FilmOverlay";
import FilmPicture from "./FilmPicture";
import FilmStill from "./FilmStill";
import "./film.css";

type Props = {
  format: FilmFormat;
};

// The film follows the scroll with a light inertia: a wheel notch glides instead of jumping. Critically damped: the fastest
// spring that never overshoots, about 90 % of the way in 0.17 s.
const SMOOTHING = { stiffness: 280, damping: 24, mass: 0.5, restDelta: 0.0002 } as const;

export default function FilmScene({ format }: Props) {
  const mode = useFilmMode();
  const isDesktop = useIsDesktop();
  const isVisibleTree = isDesktop !== null && isDesktop === (format === "desktop");
  const scrubbing = isVisibleTree && mode === "scrub";

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scroll = useSectionProgress(sectionRef, stageRef, scrubbing);
  // Canvas, captions and closing card all read this one value, so they stay in sync.
  const progress = useSpring(scroll, SMOOTHING);
  // Behind the stage: when a phone's toolbar retracts, the strip under the stage matches the closing card.
  const backdrop = useTransform(progress, [...END_CARD.wash], [0, 1]);
  const cut = FILM[format];

  // Arriving mid-page (reload, back button) must not replay the film up to that point.
  useEffect(() => {
    if (scrubbing) progress.jump(scroll.get());
  }, [scrubbing, progress, scroll]);

  const showStill = useCallback(() => setFilmMode("static"), []);
  const playFilm = useCallback(() => {
    setFilmMode("scrub");
    requestAnimationFrame(() => {
      const section = sectionRef.current;
      if (!section) return;
      glideTo(section, "start");
      // The button that had focus is now hidden: keep keyboard users at the start of the film.
      section.focus({ preventScroll: true });
    });
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        tabIndex={-1}
        className={`film-scrub film-scrub--${format}`}
        aria-label="RYVO film"
      >
        <p className="sr-only">
          Scroll to play a short film about the RYVO Arches hoodie, or use Skip film to go straight to the home page.
        </p>
        <motion.div className="film-backdrop" style={{ opacity: backdrop }} aria-hidden="true" />
        <div ref={stageRef} className="film-stage">
          <FilmPicture format={format} index={0} alt="" className="film-poster" eager />
          {scrubbing && <FilmCanvas format={format} progress={progress} onFatal={showStill} />}
          <div className="film-grain" aria-hidden="true" />
          <FilmOverlay progress={progress} cues={cut.cues} duration={cut.duration} />
          <FilmEndCard progress={progress} logoAt={cut.logoAt} />
        </div>
      </section>
      <FilmStill format={format} onPlay={playFilm} />
    </>
  );
}
