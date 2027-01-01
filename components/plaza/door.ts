import type { Shot } from "./camera";
import { BLADE_SLOPE, BLADE_WIDTH } from "./plan";

export type StageSize = { width: number; height: number };

// The door opens in the side of the blade, on the ground, this far from the star, in metres.
const FROM_THE_STAR = 21;
// Its top corner keeps this share of the height of the blade above it.
const UNDER_THE_SLOPE = 0.85 * BLADE_SLOPE;

/** The door has the shape of the screen, so that its picture fills the screen once the camera stands in front of it. */
function doorSize({ width, height }: StageSize): { wide: number; high: number } {
  const ratio = height / width;
  const wide = (UNDER_THE_SLOPE * FROM_THE_STAR) / (ratio + UNDER_THE_SLOPE / 2);
  return { wide, high: wide * ratio };
}

/** Face to face with the door: nothing else is left on the screen. */
export function atTheDoor(at: number, size: StageSize): Shot {
  const { wide, high } = doorSize(size);
  return { at, target: [BLADE_WIDTH / 2, FROM_THE_STAR, high / 2], azimuth: 90, elevation: 0, lens: 34, span: wide, shift: [0, 0] };
}

type Point = readonly [number, number, number];

/** The four corners of the door on the wall, the foot first then round, so that its face is towards the camera. */
export function doorCorners(size: StageSize): readonly Point[] {
  const { wide, high } = doorSize(size);
  const x = BLADE_WIDTH / 2;
  const [near, far] = [FROM_THE_STAR - wide / 2, FROM_THE_STAR + wide / 2];
  return [[x, near, 0], [x, far, 0], [x, far, high], [x, near, high]];
}

/** The part of a picture that `object-fit: cover` shows in a box: its corner and its size, as shares of the picture. */
export function coverCrop(picture: StageSize, box: StageSize, [x, y]: readonly [number, number]): readonly [number, number, number, number] {
  const scale = Math.max(box.width / picture.width, box.height / picture.height);
  const [wide, high] = [box.width / (picture.width * scale), box.height / (picture.height * scale)];
  return [(1 - wide) * x, (1 - high) * y, wide, high];
}
