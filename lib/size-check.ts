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
  // "both": height and weight agree. "split": they point to two sizes. One name: the other is off the table.
  basis: "both" | "split" | "height" | "weight";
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

// Sizes come smallest first. When ranges overlap, the best centred one wins and a tie goes to the larger.
export function adviseSize(fit: Fit[], height: number, weight: number): SizeAdvice | null {
  const tall = fit.filter((entry) => holds(entry.height, height));
  const heavy = fit.filter((entry) => holds(entry.weight, weight));
  const shared = tall.filter((entry) => heavy.includes(entry));

  if (shared.length > 0) {
    const score = (entry: Fit) => distance(entry.height, height) + distance(entry.weight, weight);
    const best = shared.reduce((kept, entry) => (score(entry) <= score(kept) ? entry : kept));
    return { size: best.size, basis: "both", byHeight: best.size, byWeight: best.size };
  }
  if (tall.length > 0 && heavy.length > 0) {
    // They disagree: the larger of the two leaves room, taken at its nearest to the other.
    const weightIsLarger = fit.indexOf(heavy[0]) > fit.indexOf(tall[0]);
    const byHeight = (weightIsLarger ? tall[tall.length - 1] : tall[0]).size;
    const byWeight = (weightIsLarger ? heavy[0] : heavy[heavy.length - 1]).size;
    return { size: weightIsLarger ? byWeight : byHeight, basis: "split", byHeight, byWeight };
  }
  if (heavy.length > 0) {
    const size = heavy[heavy.length - 1].size;
    return { size, basis: "weight", byHeight: "", byWeight: size };
  }
  if (tall.length > 0) {
    const size = tall[tall.length - 1].size;
    return { size, basis: "height", byHeight: size, byWeight: "" };
  }
  return null;
}
