import { COLLECTION_PATH } from "@/lib/routes";
import { FILM_FPS, FILM_FRAMES, FILM_VERSION } from "./film-frames";
import type { FilmTimeline } from "./film-math";

export type FilmFormat = keyof typeof FILM_FRAMES;

export type FilmCue = {
  text: string;
  /** Film time in seconds. */
  start: number;
  end: number;
};

export type FilmCut = {
  frameCount: number;
  width: number;
  height: number;
  duration: number;
  cues: readonly FilmCue[];
  /** Centre of the closing light burst, as a share of the stage: the logo's star lands there. */
  burst: { x: number; y: number };
  /** Zero-based frame used by the still version: the eagle with its red wing. */
  stillFrame: number;
};

/** The film leads to the collection: "Skip film", "Discover the collection". */
export const COLLECTION_HREF = COLLECTION_PATH;

/** Section progress: the first frame holds until `hold`, the last one is reached at `filmEnd`. */
export const FILM_TIMELINE: FilmTimeline = { hold: 0.03, filmEnd: 0.86 };

/** Section progress ranges of the closing card, after the film has washed out to white. */
export const END_CARD = {
  wash: [0.83, 0.89],
  star: [0.87, 0.93],
  letters: [0.91, 0.96],
  cta: [0.945, 0.99],
} as const;

export const CUE_FADE_SECONDS = 0.6;

/** Tailwind's `lg` in rem, so it follows the visitor's default font size exactly like the CSS does. */
export const DESKTOP_MEDIA = "(min-width: 64rem)";

/** The R foot and the Y blade lean 36 degrees from vertical: 29.63% of the logo width over its height. */
export const LOGO_SLANT = 0.2963;

const BASE_URL = (process.env.NEXT_PUBLIC_FILM_BASE_URL ?? "/media/film").replace(/\/+$/, "");

const frameAtSecond = (seconds: number, frameCount: number) =>
  Math.min(frameCount - 1, Math.round(seconds * FILM_FPS));

export const FILM: Record<FilmFormat, FilmCut> = {
  desktop: {
    frameCount: FILM_FRAMES.desktop.count,
    width: FILM_FRAMES.desktop.width,
    height: FILM_FRAMES.desktop.height,
    duration: FILM_FRAMES.desktop.count / FILM_FPS,
    cues: [
      { text: "Cut at 36°.", start: 1.2, end: 4.0 },
      { text: "Black. White. Nothing in between.", start: 8.2, end: 11.8 },
    ],
    burst: { x: 0.5, y: 0.48 },
    stillFrame: frameAtSecond(3.3, FILM_FRAMES.desktop.count),
  },
  mobile: {
    frameCount: FILM_FRAMES.mobile.count,
    width: FILM_FRAMES.mobile.width,
    height: FILM_FRAMES.mobile.height,
    duration: FILM_FRAMES.mobile.count / FILM_FPS,
    cues: [
      { text: "Cut at 36°.", start: 1.2, end: 4.0 },
      { text: "Black. White. Nothing in between.", start: 8.0, end: 11.6 },
    ],
    burst: { x: 0.5, y: 0.43 },
    stillFrame: frameAtSecond(3.7, FILM_FRAMES.mobile.count),
  },
};

export function frameUrl(format: FilmFormat, index: number): string {
  return `${BASE_URL}/${format}/f_${String(index + 1).padStart(3, "0")}.webp?v=${FILM_VERSION}`;
}

export function frameUrls(format: FilmFormat): string[] {
  return Array.from({ length: FILM[format].frameCount }, (_, index) => frameUrl(format, index));
}
