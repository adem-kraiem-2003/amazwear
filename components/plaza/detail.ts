import type { StageSize } from "./door";

/** How finely the 3D draws while it moves: canvas pixels for each pixel of the page. At rest it draws them all. */
export type Detail = {
  density: number;
  /** The last frames drawn at this density, in ms. */
  seen: readonly number[];
  /** How many steady frames are needed before a finer picture is tried. */
  patience: number;
  /** The last change was to a finer picture: if it does not hold, the next try waits longer. */
  isTrial: boolean;
};

// About what the integrated card of a laptop keeps up with.
const BUDGET = 2_000_000;
const LEAST = 0.8;
const STEP = 0.8;
const SLOW_MS = 24;
const STEADY_MS = 18;
const JUDGED = 12;
const PATIENCE = 90;
const MOST_PATIENCE = PATIENCE * 8;

/** `finest` is the density of the screen: a finer picture could not be seen. */
export function startingDetail({ width, height }: StageSize, finest: number): Detail {
  const affordable = Math.sqrt(BUDGET / (width * height));
  return { density: Math.min(finest, Math.max(LEAST, affordable)), seen: [], patience: PATIENCE, isTrial: false };
}

/** One more frame of movement, `elapsed` ms after the one before. */
export function paced(detail: Detail, elapsed: number, finest: number): Detail {
  const seen = [...detail.seen, elapsed].slice(-detail.patience);
  const least = Math.min(LEAST, finest);

  const recent = seen.slice(-JUDGED);
  const isSlow = recent.length === JUDGED && recent.filter((ms) => ms > SLOW_MS).length > JUDGED / 2;
  if (isSlow && detail.density > least) {
    const patience = detail.isTrial ? Math.min(MOST_PATIENCE, detail.patience * 2) : detail.patience;
    return { density: Math.max(least, detail.density * STEP), seen: [], patience, isTrial: false };
  }

  const isSteady = seen.length === detail.patience && seen.filter((ms) => ms > STEADY_MS).length < seen.length / 20;
  if (isSteady && detail.density < finest) {
    return { ...detail, density: Math.min(finest, detail.density / STEP), seen: [], isTrial: true };
  }
  return { ...detail, seen };
}
