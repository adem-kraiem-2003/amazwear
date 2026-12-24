// A flat hoodie drawn in centimetres: 1 SVG unit is 1 cm, x = 0 is the middle, y = 0 the top of the shoulder.
export type HoodieShape = { chest: number; length: number; shoulder: number; sleeve: number; hem: number };
export type Line = readonly [x1: number, y1: number, x2: number, y2: number];

export const SHAPE_KEYS = ["chest", "length", "shoulder", "sleeve", "hem"] as const;

// Not measured by the shop: the same on every size, so they never suggest a difference.
const NECK = 10;
const SHOULDER_DROP = 4.8;
const ARMHOLE = 30;
const CUFF = 10;
const RIB = 6;
const HOOD_TOP = 31;
const MARGIN = 5;
const SLEEVE_ANGLE = (66 * Math.PI) / 180;
const DIR = { x: Math.cos(SLEEVE_ANGLE), y: Math.sin(SLEEVE_ANGLE) };

export const HOOD = "M-12 2C-18 -13 -14 -30 0 -31C14 -30 18 -13 12 2C8 9 4 12 0 13C-4 12 -8 9 -12 2Z";
export const FACE = "M-8.6 3C-11.5 -10 -8 -23.5 0 -24C8 -23.5 11.5 -10 8.6 3C6 7 3 9.5 0 10.5C-3 9.5 -6 7 -8.6 3Z";

export function hoodieShape(values: Record<string, number>): HoodieShape | null {
  if (!SHAPE_KEYS.every((key) => values[key] > 0)) return null;
  const { chest, length, shoulder, sleeve, hem } = values;
  return { chest, length, shoulder, sleeve, hem };
}

export function blend(from: HoodieShape, to: HoodieShape, share: number): HoodieShape {
  const mix = (key: keyof HoodieShape) => from[key] + (to[key] - from[key]) * share;
  return { chest: mix("chest"), length: mix("length"), shoulder: mix("shoulder"), sleeve: mix("sleeve"), hem: mix("hem") };
}

const at = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;

function points(shape: HoodieShape) {
  const tip = { x: shape.shoulder / 2, y: SHOULDER_DROP };
  const cuffOut = { x: tip.x + DIR.x * shape.sleeve, y: tip.y + DIR.y * shape.sleeve };
  return {
    tip,
    pit: { x: shape.chest / 2, y: ARMHOLE },
    cuffOut,
    cuffIn: { x: cuffOut.x - DIR.y * CUFF, y: cuffOut.y + DIR.x * CUFF },
    hem: { x: shape.hem / 2, y: shape.length },
  };
}

type Corner = { control?: readonly [number, number]; to: readonly [number, number] };

function rightSide(shape: HoodieShape): Corner[] {
  const { tip, pit, cuffOut, cuffIn, hem } = points(shape);
  return [
    { to: [NECK, 0] },
    { control: [tip.x * 0.6, 1.4], to: [tip.x, tip.y] },
    { control: [tip.x + DIR.x * 20 + 2, tip.y + DIR.y * 20], to: [cuffOut.x, cuffOut.y] },
    { to: [cuffIn.x, cuffIn.y] },
    { to: [pit.x, pit.y] },
    { control: [pit.x - 0.6, shape.length * 0.7], to: [pit.x - 0.4, shape.length - RIB - 1] },
    { to: [hem.x, hem.y] },
  ];
}

// The left side is the right one walked backwards, so each curve hands its control point to the corner before it.
function mirrored(corners: Corner[]): Corner[] {
  return corners
    .map((corner, index) => {
      const control = corners[index + 1]?.control;
      return { control: control && ([-control[0], control[1]] as const), to: [-corner.to[0], corner.to[1]] as const };
    })
    .reverse();
}

// Left open at the neck, where the hood goes.
export function outline(shape: HoodieShape): string {
  const right = rightSide(shape);
  const [start, ...rest] = [...right, ...mirrored(right)];
  const steps = rest.map(({ control, to }) => (control ? `Q${at(...control)} ${at(...to)}` : `L${at(...to)}`));
  return `M${at(...start.to)}${steps.join("")}`;
}

export function seams(shape: HoodieShape): string {
  const { tip, pit, cuffOut, cuffIn } = points(shape);
  const pocket = { half: shape.chest * 0.31, bottom: shape.length - RIB - 2, top: shape.length - RIB - 22 };
  const sides = [1, -1].map((side) =>
    [
      `M${at(side * tip.x, tip.y)}Q${at(side * (tip.x - 3.5), 18)} ${at(side * pit.x, pit.y)}`,
      `M${at(side * (cuffOut.x - DIR.x * RIB), cuffOut.y - DIR.y * RIB)}L${at(side * (cuffIn.x - DIR.x * RIB), cuffIn.y - DIR.y * RIB)}`,
      `M${at(side * pocket.half, pocket.bottom)}V${(pocket.bottom - 7).toFixed(2)}L${at(side * pocket.half * 0.66, pocket.top)}`,
      `M${at(side * 3, 10.5)}C${at(side * 3.6, 16)} ${at(side * 2.6, 20)} ${at(side * 3.4, 26)}`,
    ].join(""),
  );
  const pocketTop = `M${at(-pocket.half * 0.66, pocket.top)}H${(pocket.half * 0.66).toFixed(2)}`;
  const hemSeam = `M${at(-pit.x + 0.5, shape.length - RIB)}H${(pit.x - 0.5).toFixed(2)}`;
  return `${sides.join("")}${pocketTop}${hemSeam}`;
}

export function ribbing(shape: HoodieShape): string {
  const { cuffOut, cuffIn, hem } = points(shape);
  const count = Math.floor(shape.hem / 1.6);
  const hemLines = Array.from({ length: count }, (_, i) => {
    const x = -hem.x + ((i + 0.5) * shape.hem) / count;
    return `M${at(x, shape.length - RIB + 0.4)}V${(shape.length - 0.4).toFixed(2)}`;
  });
  const cuffLines = [1, -1].flatMap((side) =>
    [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((share) => {
      const x = cuffOut.x + (cuffIn.x - cuffOut.x) * share;
      const y = cuffOut.y + (cuffIn.y - cuffOut.y) * share;
      return `M${at(side * (x - DIR.x * 0.4), y - DIR.y * 0.4)}L${at(side * (x - DIR.x * (RIB - 0.4)), y - DIR.y * (RIB - 0.4))}`;
    }),
  );
  return [...hemLines, ...cuffLines].join("");
}

export function dimensionLines(shape: HoodieShape): Record<string, Line> {
  const { tip, pit, cuffOut, hem } = points(shape);
  const aside = 3.4;
  return {
    chest: [-pit.x, pit.y + 1, pit.x, pit.y + 1],
    length: [NECK, 0, NECK, hem.y],
    shoulder: [-tip.x, tip.y, tip.x, tip.y],
    sleeve: [tip.x + DIR.y * aside, tip.y - DIR.x * aside, cuffOut.x + DIR.y * aside, cuffOut.y - DIR.x * aside],
    hem: [-hem.x, hem.y + 4, hem.x, hem.y + 4],
  };
}

// Only the body: the customer gives a width and a length, not the sleeves.
export function ownedBody(chest: number, length: number, like: HoodieShape): string {
  const half = chest / 2;
  const hem = (like.hem / like.chest) * half;
  const right = [`Q${at(half * 0.6, 1.4)} ${at(half - 1, 5)}`, at(half, ARMHOLE), at(half - 0.4, length - RIB - 1), at(hem, length)];
  const left = [at(-hem, length), at(-half + 0.4, length - RIB - 1), at(-half, ARMHOLE), at(-half + 1, 5)];
  return `M${at(NECK, 0)}${right[0]}L${[...right.slice(1), ...left].join("L")}Q${at(-half * 0.6, 1.4)} ${at(-NECK, 0)}`;
}

// One frame for every size, so a bigger size looks bigger.
export function frame(shapes: HoodieShape[], hoodShown = HOOD_TOP) {
  const half = Math.max(...shapes.map((shape) => points(shape).cuffOut.x)) + MARGIN + 3;
  const bottom = Math.max(...shapes.flatMap((shape) => [shape.length + 4, points(shape).cuffIn.y])) + MARGIN;
  return { x: -half, y: -hoodShown - MARGIN, width: half * 2, height: bottom + hoodShown + MARGIN };
}
