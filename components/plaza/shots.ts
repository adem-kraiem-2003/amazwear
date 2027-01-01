import type { Shot } from "./camera";
import { atTheDoor, type StageSize } from "./door";

export type PlazaFormat = "mobile" | "desktop";
export type { StageSize };

/** From here to the end of the descent, the picture in the door fills the screen. */
export const AT_THE_DOOR = 0.92;

const LOW_ON_PHONE = -0.04;
// What the words of the last beat take at the foot of a phone, in pixels, and what the blade and its shadow take under the
// middle of the shot, as a share of its width.
const WORDS_HEIGHT = 204;
const BLADE_FOOT = 0.49;

// The first shot of the descent and the last one of the finale are the plan, placed over the logo of the page: see stage.ts.
// The descent ends in front of the door: see door.ts.
// One movement round the blade, through two shots without braking; it stops to let the words in, then goes to the door.
// From that stop on the camera is level, so that the door is a true rectangle on the screen and its picture lies on it.
const DESCENT: Record<PlazaFormat, readonly Shot[]> = {
  desktop: [
    { at: 0.18, target: [0.2, 12, 3], azimuth: 20, elevation: 34, lens: 24, span: 128, shift: [0.02, -0.06] },
    { at: 0.34, target: [0.1, 14, 5.5], azimuth: 48, elevation: 14, lens: 28, span: 88, shift: [0.05, -0.15] },
    { at: 0.52, rest: true, target: [0, 15, 8], azimuth: 90, elevation: 0, lens: 30, span: 68, shift: [0.08, -0.24] },
    { at: 0.72, rest: true, target: [0, 15, 8], azimuth: 90, elevation: 0, lens: 30, span: 64, shift: [0.08, -0.24] },
  ],
  mobile: [
    { at: 0.18, target: [0.2, 13, 3], azimuth: 20, elevation: 36, lens: 20, span: 86, shift: [0, -0.02] },
    { at: 0.34, target: [0.1, 15.5, 6], azimuth: 48, elevation: 17, lens: 24, span: 56, shift: [0, -0.03] },
    { at: 0.52, rest: true, target: [0, 17, 9], azimuth: 90, elevation: 0, lens: 26, span: 39, shift: [0, LOW_ON_PHONE] },
    { at: 0.72, rest: true, target: [0, 17, 9], azimuth: 90, elevation: 0, lens: 26, span: 37, shift: [0, LOW_ON_PHONE] },
  ],
};

const RISE: Record<PlazaFormat, readonly Shot[]> = {
  desktop: [{ at: 0, target: [2, 22, 6], azimuth: -24, elevation: 9, lens: 56, span: 84, shift: [0, 0] }],
  mobile: [{ at: 0, target: [0, 18, 4], azimuth: -24, elevation: 14, lens: 44, span: 60, shift: [0, 0] }],
};

/** On a short phone the blade stands higher, so that its shadow doesn't fall on the words. The way there rises with it. */
function aboveTheWords(shot: Shot, { width, height }: StageSize): Shot {
  const highest = 1 - (2 * (height - WORDS_HEIGHT - BLADE_FOOT * width)) / height;
  return { ...shot, shift: [shot.shift[0], Math.max(shot.shift[1], highest)] };
}

export function descent(format: PlazaFormat, plan: Shot, size: StageSize): readonly Shot[] {
  const shots = DESCENT[format];
  return [plan, ...(format === "mobile" ? shots.map((shot) => aboveTheWords(shot, size)) : shots), atTheDoor(AT_THE_DOOR, size)];
}

export const rise = (format: PlazaFormat, plan: Shot): readonly Shot[] => [...RISE[format], plan];
