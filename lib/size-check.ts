import type { SizeGuide } from "./types";

export const MEASURES: Record<string, string> = {
  chest: "Chest",
  length: "Length",
  shoulder: "Shoulders",
  sleeve: "Sleeve",
  waist: "Waist",
  hip: "Hips",
  thigh: "Thigh",
  inseam: "Inseam",
  outseam: "Outseam",
  rise: "Rise",
  legOpening: "Leg opening",
};

// Measurements this version cannot name are left out; a guide with nothing left is no guide.
export function usableGuide(guide: SizeGuide | null | undefined): SizeGuide | null {
  if (!guide) return null;
  const measures = guide.measures.filter((key) => key in MEASURES);
  return measures.length > 0 && guide.sizes.length > 0 ? { ...guide, measures, fit: guide.fit ?? [] } : null;
}

export type Fit = SizeGuide["fit"][number];

export type SizeAdvice = {
  size: string;
  // "both": height and weight agree. "split": they point to two sizes.
  basis: "both" | "split";
  byHeight: string;
  byWeight: string;
};

export function parseNumber(text: string, range: { min: number; max: number }): number | null {
  const clean = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const value = Number(clean);
  return value >= range.min && value <= range.max ? value : null;
}

const holds = ([min, max]: [number, number], value: number) => value >= min && value <= max;

function distance([min, max]: [number, number], value: number): number {
  return Math.abs(value - (min + max) / 2) / Math.max(1, max - min);
}

// Outside every range nothing fits; between two ranges the size above does.
function sizesFor(fit: Fit[], body: "height" | "weight", value: number): Fit[] {
  const holding = fit.filter((entry) => holds(entry[body], value));
  if (holding.length > 0 || fit.every((entry) => entry[body][0] > value)) return holding;
  const above = fit.find((entry) => entry[body][0] > value);
  return above ? [above] : [];
}

// Sizes come smallest first. When ranges overlap, the best centred one wins and a tie goes to the larger.
export function adviseSize(fit: Fit[], height: number, weight: number): SizeAdvice | null {
  const tall = sizesFor(fit, "height", height);
  const heavy = sizesFor(fit, "weight", weight);
  // One number alone would be a guess, and a wrong size comes back as a return.
  if (tall.length === 0 || heavy.length === 0) return null;

  const shared = tall.filter((entry) => heavy.includes(entry));
  if (shared.length > 0) {
    const score = (entry: Fit) => distance(entry.height, height) + distance(entry.weight, weight);
    const best = shared.reduce((kept, entry) => (score(entry) <= score(kept) ? entry : kept));
    return { size: best.size, basis: "both", byHeight: best.size, byWeight: best.size };
  }
  // They disagree: the larger of the two leaves room, taken at its nearest to the other.
  const weightIsLarger = fit.indexOf(heavy[0]) > fit.indexOf(tall[0]);
  const byHeight = (weightIsLarger ? tall[tall.length - 1] : tall[0]).size;
  const byWeight = (weightIsLarger ? heavy[0] : heavy[heavy.length - 1]).size;
  return { size: weightIsLarger ? byWeight : byHeight, basis: "split", byHeight, byWeight };
}
