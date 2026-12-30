"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { cueRange } from "./film-math";
import { AFTER_FILM_HREF, CUE_FADE_SECONDS, END_CARD, FILM_TIMELINE, type FilmCue } from "./film-manifest";

type Props = {
  progress: MotionValue<number>;
  cues: readonly FilmCue[];
  duration: number;
};

const HINT_END = 0.025;

function Cue({ cue, duration, progress }: { cue: FilmCue; duration: number; progress: MotionValue<number> }) {
  const range = cueRange(cue.start, cue.end, duration, FILM_TIMELINE, CUE_FADE_SECONDS);
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, range, [16, 0, 0, -16]);
  return (
    <motion.p className="film-cue" style={{ opacity, y }}>
      {cue.text}
    </motion.p>
  );
}

export default function FilmOverlay({ progress, cues, duration }: Props) {
  const hintOpacity = useTransform(progress, [0, HINT_END], [1, 0]);
  const railScale = useTransform(progress, [FILM_TIMELINE.hold, FILM_TIMELINE.filmEnd], [0, 1]);
  // Gone once the wash covers the stage: a link under it would still take focus and clicks unseen.
  const skipOpacity = useTransform(progress, [...END_CARD.wash], [1, 0]);
  const skipVisibility = useTransform(skipOpacity, (value) => (value > 0.02 ? "visible" : "hidden"));

  return (
    <>
      <div className="film-cues">
        {cues.map((cue) => (
          <Cue key={cue.text} cue={cue} duration={duration} progress={progress} />
        ))}
      </div>

      <motion.div className="film-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
        <span>Scroll</span>
        <span className="film-hint-line" />
      </motion.div>

      <div className="film-rail" aria-hidden="true">
        <motion.span className="film-rail-fill" style={{ scaleY: railScale }} />
      </div>

      <motion.div className="film-skip" style={{ opacity: skipOpacity, visibility: skipVisibility }}>
        <Link href={AFTER_FILM_HREF} className="film-skip-link">
          Skip film
          <PhosphorIcon icon="arrow_forward" size={16} />
        </Link>
      </motion.div>
    </>
  );
}
