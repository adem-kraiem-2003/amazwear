import type { SizeGuide } from "./types";

export type Unit = "cm" | "in";
export type Owned = Record<string, number | null>;

export type OwnedMatch = {
  size: string;
  // Two sizes are as close in width: both are named, length decides.
  between: string[] | null;
  close: boolean;
};

const CM_PER_INCH = 2.54;
const SAME_WITHIN_CM = 0.5;
const FALLBACK_STEP_CM = 3;
const TIE_SHARE_OF_STEP = 0.25;

const TOP_MATCH = ["chest", "length"] as const;
const TROUSERS_MATCH = ["waist", "outseam"] as const;

const TOP_GARMENTS: Record<string, string> = {
  hoodie: "hoodie",
  sweatshirt: "sweatshirt",
  tshirt: "T-shirt",
  jacket: "jacket",
};

export const MEASURES: Record<string, { name: string; how: string }> = {
  chest: { name: "Chest width", how: "Lay it flat. Measure straight across, from armpit to armpit." },
  length: { name: "Length", how: "From the highest point of the shoulder, beside the neck, straight down to the hem." },
  shoulder: { name: "Shoulder width", how: "Across the back, from one shoulder seam to the other." },
  sleeve: { name: "Sleeve length", how: "From the shoulder seam down to the end of the cuff." },
  hem: { name: "Hem width", how: "Straight across the bottom edge, without stretching it." },
  waist: { name: "Waist width", how: "Lay them flat. Measure straight across the waistband, without stretching it." },
  hip: { name: "Hip width", how: "Straight across the widest part, below the pockets." },
  thigh: { name: "Thigh width", how: "Straight across one leg, just below the crotch." },
  inseam: { name: "Inseam", how: "Along the inside of the leg, from the crotch to the hem." },
  outseam: { name: "Outseam", how: "Along the outside of the leg, from the top of the waistband to the hem." },
  rise: { name: "Rise", how: "From the crotch seam up to the top of the waistband, at the front." },
  legOpening: { name: "Leg opening", how: "Straight across the bottom of one leg." },
};

// The two measurements a customer takes on their own garment, in a few words.
export const MATCH_HINTS: Record<string, string> = {
  chest: "From armpit to armpit",
  length: "From the shoulder, beside the neck, to the hem",
  waist: "Straight across the waistband",
  outseam: "From the waistband to the hem, outer side",
};

// Measurements this version cannot name are left out; a guide with nothing left is no guide.
export function usableGuide(guide: SizeGuide | null | undefined): SizeGuide | null {
  if (!guide) return null;
  const measures = guide.measures.filter((key) => key in MEASURES);
  return measures.length > 0 && guide.sizes.length > 0 ? { ...guide, measures } : null;
}

export function garmentWords(garment: string): { mine: string; it: string } {
  const top = TOP_GARMENTS[garment];
  if (top) return { mine: `a ${top}`, it: "it" };
  return garment === "trousers" ? { mine: "trousers", it: "them" } : { mine: "one", it: "it" };
}

export function matchKeys(guide: SizeGuide): readonly [string, string] | null {
  const keys = guide.garment === "trousers" ? TROUSERS_MATCH : TOP_MATCH;
  return keys.every((key) => guide.sizes.every((entry) => entry.values[key] > 0)) ? keys : null;
}

export function valuesOf(guide: SizeGuide, size: string): Record<string, number> {
  return guide.sizes.find((entry) => entry.size === size)?.values ?? {};
}

function roundTo1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function fromCm(cm: number, unit: Unit): number {
  return roundTo1(unit === "in" ? cm / CM_PER_INCH : cm);
}

export function toCm(value: number, unit: Unit): number {
  return unit === "in" ? value * CM_PER_INCH : value;
}

export function formatMeasure(cm: number, unit: Unit): string {
  return `${fromCm(cm, unit)} ${unit}`;
}

export function parseMeasure(text: string, unit: Unit, range: { min: number; max: number }): number | null {
  const clean = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const cm = toCm(Number(clean), unit);
  return cm >= range.min && cm <= range.max ? cm : null;
}

function widestStep(values: number[]): number {
  const steps = values.slice(1).map((value, index) => Math.abs(value - values[index]));
  return Math.max(0, ...steps) || FALLBACK_STEP_CM;
}

export function closestToOwned(guide: SizeGuide, owned: Owned): OwnedMatch | null {
  const keys = matchKeys(guide);
  if (!keys) return null;
  const [widthKey, lengthKey] = keys;
  const width = owned[widthKey];
  const length = owned[lengthKey];
  if (!width || !length) return null;

  const step = widestStep(guide.sizes.map((entry) => entry.values[widthKey]));
  const ranked = guide.sizes
    .map(({ size, values }) => ({
      size,
      widthGap: Math.abs(values[widthKey] - width),
      lengthGap: Math.abs(values[lengthKey] - length),
    }))
    .sort((a, b) => a.widthGap - b.widthGap || a.lengthGap - b.lengthGap);

  const [first, second] = ranked;
  if (first.widthGap > step) return { size: first.size, between: null, close: false };
  if (!second || second.widthGap - first.widthGap > step * TIE_SHARE_OF_STEP) {
    return { size: first.size, between: null, close: true };
  }
  const best = second.lengthGap < first.lengthGap ? second : first;
  const pair = [first.size, second.size];
  return { size: best.size, between: guide.sizes.map((entry) => entry.size).filter((size) => pair.includes(size)), close: true };
}

function gapWords(gap: number, unit: Unit, more: string, less: string): string | null {
  return Math.abs(gap) < SAME_WITHIN_CM ? null : `${formatMeasure(Math.abs(gap), unit)} ${gap > 0 ? more : less}`;
}

export function describeGap(guide: SizeGuide, size: string, owned: Owned, unit: Unit): string {
  const keys = matchKeys(guide);
  if (!keys) return "";
  const values = valuesOf(guide, size);
  const width = gapWords(values[keys[0]] - (owned[keys[0]] ?? 0), unit, "wider", "narrower");
  const length = gapWords(values[keys[1]] - (owned[keys[1]] ?? 0), unit, "longer", "shorter");
  if (!width && !length) return "Same width and length as yours.";
  return `${width ?? "Same width"}, ${length ?? "same length"}.`;
}

// Room is what is left around the chest: the garment all the way round, less the body.
export function chestRooms(guide: SizeGuide, body: number): { size: string; room: number }[] {
  return guide.sizes
    .filter((entry) => entry.values.chest > 0)
    .map((entry) => ({ size: entry.size, room: roundTo1(entry.values.chest * 2 - body) }));
}

export function sizeForChest(guide: SizeGuide, body: number): string {
  if (!guide.chestRoom) return "";
  const { min, max } = guide.chestRoom;
  const middle = (min + max) / 2;
  const [best] = chestRooms(guide, body)
    .filter(({ room }) => room >= min && room <= max)
    .sort((a, b) => Math.abs(a.room - middle) - Math.abs(b.room - middle));
  return best?.size ?? "";
}
