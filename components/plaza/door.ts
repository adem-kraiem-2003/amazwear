import { projection, type Shot, type View } from "./camera";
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

/** Moves a picture as large as the stage into the door, wherever the camera sees it from. */
export function doorTransform(view: View, size: StageSize): string {
  const { width, height } = size;
  const { wide, high } = doorSize(size);
  const matrix = projection(view, width / height);
  const onStage = (y: number, z: number) => {
    const at = (row: number) => matrix[row] * (BLADE_WIDTH / 2) + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row];
    return [((at(0) / at(3) + 1) / 2) * width, ((1 - at(1) / at(3)) / 2) * height];
  };
  const [left, bottom] = onStage(FROM_THE_STAR - wide / 2, 0);
  const [right, top] = onStage(FROM_THE_STAR + wide / 2, high);
  const scale = [(right - left) / width, (bottom - top) / height].map((share) => share.toFixed(5));
  return `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px) scale(${scale.join(", ")})`;
}
