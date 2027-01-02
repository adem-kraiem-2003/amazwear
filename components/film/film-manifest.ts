import { HOME_PATH } from "@/lib/routes";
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
  /** Where the logo's star lands on the closing card, as a share of the stage. */
  logoAt: { x: number; y: number };
  /** Zero-based frame used by the still version: the back print, fully lit. */
  stillFrame: number;
};

/** Where the film leads: "Skip film", "Enter the site". */
export const AFTER_FILM_HREF = HOME_PATH;

/** Section progress: the first frame holds until `hold`, the last one is reached at `filmEnd`. */
export const FILM_TIMELINE: FilmTimeline = { hold: 0.012, filmEnd: 0.78 };

/** Section progress ranges of the closing card: the last frame is held, then the page colour is cut across it. */
export const END_CARD = {
  wash: [0.82, 0.89],
  star: [0.87, 0.93],
  letters: [0.91, 0.96],
  cta: [0.945, 0.99],
} as const;

export const CUE_FADE_SECONDS = 0.4;

/** Tailwind's `lg` in rem, so it follows the visitor's default font size exactly like the CSS does. */
export const DESKTOP_MEDIA = "(min-width: 64rem)";

/** The R foot and the Y blade lean 36 degrees from vertical: 29.63% of the logo width over its height. */
export const LOGO_SLANT = 0.2963;

const BASE_URL = (process.env.NEXT_PUBLIC_FILM_BASE_URL ?? "/media/film").replace(/\/+$/, "");

const frameAtSecond = (seconds: number, frameCount: number) =>
  Math.min(frameCount - 1, Math.round(seconds * FILM_FPS));

const CUES: readonly FilmCue[] = [
  { text: "RYVO Arches Hoodie.", start: 0.5, end: 2.4 },
  { text: "One small vase on the front.", start: 3.6, end: 4.8 },
];

export const FILM: Record<FilmFormat, FilmCut> = {
  desktop: {
    frameCount: FILM_FRAMES.desktop.count,
    width: FILM_FRAMES.desktop.width,
    height: FILM_FRAMES.desktop.height,
    duration: FILM_FRAMES.desktop.count / FILM_FPS,
    cues: CUES,
    logoAt: { x: 0.5, y: 0.48 },
    stillFrame: frameAtSecond(1.8, FILM_FRAMES.desktop.count),
  },
  mobile: {
    frameCount: FILM_FRAMES.mobile.count,
    width: FILM_FRAMES.mobile.width,
    height: FILM_FRAMES.mobile.height,
    duration: FILM_FRAMES.mobile.count / FILM_FPS,
    cues: CUES,
    logoAt: { x: 0.5, y: 0.43 },
    stillFrame: frameAtSecond(1.9, FILM_FRAMES.mobile.count),
  },
};

export function frameUrl(format: FilmFormat, index: number): string {
  return `${BASE_URL}/${format}/f_${String(index + 1).padStart(3, "0")}.webp?v=${FILM_VERSION}`;
}

export function frameUrls(format: FilmFormat): string[] {
  return Array.from({ length: FILM[format].frameCount }, (_, index) => frameUrl(format, index));
}
