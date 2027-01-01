"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { BRAND } from "@/brand/brand";
import { COLLECTION_PATH } from "@/lib/routes";
import { RYVO_STAR, RYVO_VIEWBOX } from "@/components/intro/ryvo-logo-data";
import { clamp, screenWipe, slantedWipe } from "./film-math";
import { AFTER_FILM_HREF, END_CARD, LOGO_SLANT } from "./film-manifest";
import FilmLogo, { LOGO_LETTERS, LOGO_RAYS } from "./FilmLogo";

type Props = {
  progress: MotionValue<number>;
  logoAt: { x: number; y: number };
};

const STAR_ORIGIN = `${((RYVO_STAR.cx / RYVO_VIEWBOX.width) * 100).toFixed(2)}% ${((RYVO_STAR.cy / RYVO_VIEWBOX.height) * 100).toFixed(2)}%`;

function rangeShare(value: number, [start, end]: readonly [number, number]): number {
  return clamp((value - start) / (end - start), 0, 1);
}

export default function FilmEndCard({ progress, logoAt }: Props) {
  const washClip = useTransform(progress, (value) => screenWipe(rangeShare(value, END_CARD.wash)));
  const starOpacity = useTransform(progress, [...END_CARD.star], [0, 1]);
  const starScale = useTransform(progress, [...END_CARD.star], [2.6, 1]);
  const lettersClip = useTransform(progress, (value) => slantedWipe(rangeShare(value, END_CARD.letters), LOGO_SLANT));
  const ctaOpacity = useTransform(progress, [...END_CARD.cta], [0, 1]);
  const ctaY = useTransform(progress, [...END_CARD.cta], [14, 0]);
  const ctaVisibility = useTransform(ctaOpacity, (value) => (value > 0.02 ? "visible" : "hidden"));

  // Once drawn, the logo travels to the header of the page that follows.
  const logoName = useTransform(progress, (value) => (value >= END_CARD.letters[1] ? "ryvo-logo" : "none"));

  const position = { "--logo-x": `${logoAt.x * 100}%`, "--logo-y": `${logoAt.y * 100}%` } as CSSProperties;

  return (
    <div className="film-end" style={position}>
      <motion.div className="film-end-wash" style={{ clipPath: washClip }} />
      <motion.div className="film-end-logo" aria-hidden="true" style={{ viewTransitionName: logoName }}>
        <motion.div className="film-end-layer" style={{ opacity: starOpacity, scale: starScale, transformOrigin: STAR_ORIGIN }}>
          <FilmLogo shapes={LOGO_RAYS} />
        </motion.div>
        <motion.div className="film-end-layer" style={{ clipPath: lettersClip }}>
          <FilmLogo shapes={LOGO_LETTERS} />
        </motion.div>
      </motion.div>
      <motion.div className="film-end-cta" style={{ opacity: ctaOpacity, y: ctaY, visibility: ctaVisibility }}>
        <Link href={COLLECTION_PATH} className="film-end-link film-end-link--solid">
          {BRAND.shopLabel}
          <PhosphorIcon icon="arrow_forward" size={18} />
        </Link>
        <Link href={AFTER_FILM_HREF} className="film-end-enter">
          Enter the site
        </Link>
      </motion.div>
    </div>
  );
}
