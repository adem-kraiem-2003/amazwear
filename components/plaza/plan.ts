// The plaza is the logo laid on the ground, in metres: north is up on the logo and the star is at the origin.
// scripts/plaza/build_plaza.py builds the walls from the same shapes and the same numbers.
import { RYVO_SHAPES, RYVO_STAR, RYVO_VIEWBOX } from "../intro/ryvo-logo-data";
import { sunDirection } from "../../lib/sun";

export type Point = readonly [x: number, y: number];

export const METRES_PER_UNIT = 0.5;
export const WALL_HEIGHT = 9;
export const RAY_REACH = 34.14;
export const BLADE_SLOPE = Math.tan((36 * Math.PI) / 180);
export const BLADE_WIDTH = 0.6;

const LETTERS = ["r-body", "r-foot", "y", "v", "o"] as const;

/** The middle of the logo on the plaza. */
export const PLAN_CENTRE: Point = [
  (RYVO_VIEWBOX.width / 2 - RYVO_STAR.cx) * METRES_PER_UNIT,
  (RYVO_STAR.cy - RYVO_VIEWBOX.height / 2) * METRES_PER_UNIT,
];

function ringsOf(path: string): Point[][] {
  return path
    .split("Z")
    .filter((ring) => ring.trim())
    .map((ring) => [...ring.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)] as const));
}


const areaOf = (ring: readonly Point[]) =>
  ring.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = ring[(i + 1) % ring.length];
    return sum + x * nextY - nextX * y;
  }, 0);

// In the logo's own units. Outlines turn one way and the hole of the O the other: added up, they leave the hole empty.
const LETTER_RINGS = LETTERS.flatMap((letter) =>
  ringsOf(RYVO_SHAPES[letter]).map((ring, i) => (areaOf(ring) > 0 === (i === 0) ? ring : ring.reverse())),
);

/** The foot of every wall: x1, y1, x2, y2 in metres. */
export function wallSegments(): Float32Array {
  const onPlaza = ([x, y]: Point) => [(x - RYVO_STAR.cx) * METRES_PER_UNIT, (RYVO_STAR.cy - y) * METRES_PER_UNIT];
  return new Float32Array(LETTER_RINGS.flatMap((ring) => ring.flatMap((from, i) => [...onPlaza(from), ...onPlaza(ring[(i + 1) % ring.length])])));
}

const round = (value: number) => Math.round(value * 10) / 10;
const draw = (ring: readonly Point[]) => `M${ring.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;

/** The ground that the walls and the blade keep from the sun, seen from above, as a path of the logo's own drawing. */
export function shadowPath(hour: number): string {
  const [east, north, up] = sunDirection(hour);
  const cast = (metres: number): Point => [(-east / up) * (metres / METRES_PER_UNIT), (north / up) * (metres / METRES_PER_UNIT)];
  const [dx, dy] = cast(WALL_HEIGHT);
  const moved = ([x, y]: Point): Point => [x + dx, y + dy];

  const walls = LETTER_RINGS.flatMap((ring) => [
    ring.map(moved),
    ...ring.map((from, i) => {
      const to = ring[(i + 1) % ring.length];
      const side: Point[] = [from, to, moved(to), moved(from)];
      // All turn like the outlines: with the opposite one, two overlapping sides would make a hole.
      return areaOf(side) < 0 ? side.reverse() : side;
    }),
  ]);

  const { cx, cy } = RYVO_STAR;
  const reach = RAY_REACH / METRES_PER_UNIT;
  const [tipX, tipY] = cast(RAY_REACH * BLADE_SLOPE);
  const blade: Point[] = [[cx, cy], [cx, cy - reach], [cx + tipX, cy - reach + tipY]];
  return [...walls, blade].map(draw).join("");
}
