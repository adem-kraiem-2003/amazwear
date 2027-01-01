"use client";

import Link from "next/link";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { BRAND } from "@/brand/brand";
import { COLLECTION_PATH } from "@/lib/routes";
import { AFTER_FILM_HREF, FILM, type FilmFormat } from "./film-manifest";
import FilmLogo from "./FilmLogo";
import FilmPicture from "./FilmPicture";

type Props = {
  format: FilmFormat;
  onPlay: () => void;
};

/** Shown instead of the scroll film under reduced motion, data saving, or when the frames cannot load. */
export default function FilmStill({ format, onPlay }: Props) {
  return (
    <section className={`film-still film-still--${format}`} aria-label="RYVO">
      <FilmPicture
        format={format}
        index={FILM[format].stillFrame}
        alt="Model seen from behind in the black RYVO hoodie, its back print showing three figures under two arches"
        className="film-still-image"
        eager
      />
      <div className="film-still-shade" aria-hidden="true" />
      <div className="film-still-copy">
        <FilmLogo className="film-still-logo" />
        <p className="film-still-line">Cut at 36°.</p>
        <div className="film-still-actions">
          <Link href={COLLECTION_PATH} className="film-button film-button--solid">
            {BRAND.shopLabel}
            <PhosphorIcon icon="arrow_forward" size={18} />
          </Link>
          <Link href={AFTER_FILM_HREF} className="film-button film-button--ghost">
            Enter the site
          </Link>
          <button type="button" onClick={onPlay} className="film-button film-button--ghost film-play">
            <PhosphorIcon icon="play_arrow" size={18} />
            Play the film
          </button>
        </div>
      </div>
    </section>
  );
}
