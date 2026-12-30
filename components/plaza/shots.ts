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
const DESCENT: Record<PlazaFormat, readonly Shot[]> = {
  desktop: [
    { at: 0.21, target: [6, 17, 2], azimuth: 16, elevation: 32, lens: 34, span: 128, shift: [0, -0.05] },
    { at: 0.37, target: [2, 22, 6], azimuth: 8, elevation: 7, lens: 60, span: 66, shift: [0.02, -0.12] },
    { at: 0.45, target: [2, 22, 6], azimuth: 14, elevation: 7, lens: 60, span: 64, shift: [0.02, -0.12] },
    { at: 0.615, target: [0, 15, 8], azimuth: 90, elevation: 3, lens: 30, span: 68, shift: [0.08, -0.24] },
    { at: 0.7, target: [0, 15, 8], azimuth: 90, elevation: 3, lens: 30, span: 64, shift: [0.08, -0.24] },
  ],
  mobile: [
    { at: 0.21, target: [2, 18, 2], azimuth: 18, elevation: 36, lens: 34, span: 86, shift: [0, -0.02] },
    { at: 0.37, target: [2, 16, 4], azimuth: 14, elevation: 15, lens: 44, span: 47, shift: [-0.08, -0.06] },
    { at: 0.45, target: [2, 16, 4], azimuth: 20, elevation: 15, lens: 44, span: 46, shift: [-0.08, -0.06] },
    { at: 0.615, target: [0, 17, 9], azimuth: 90, elevation: 3, lens: 26, span: 39, shift: [0, LOW_ON_PHONE] },
    { at: 0.7, target: [0, 17, 9], azimuth: 90, elevation: 3, lens: 26, span: 37, shift: [0, LOW_ON_PHONE] },
  ],
};

const RISE: Record<PlazaFormat, readonly Shot[]> = {
  desktop: [{ at: 0, target: [2, 22, 6], azimuth: -24, elevation: 9, lens: 56, span: 84, shift: [0, 0] }],
  mobile: [{ at: 0, target: [0, 18, 4], azimuth: -24, elevation: 14, lens: 44, span: 60, shift: [0, 0] }],
};

/** On a short phone the blade stands higher, so that its shadow doesn't fall on the words. */
function aboveTheWords(shot: Shot, { width, height }: StageSize): Shot {
  if (shot.azimuth !== 90) return shot;
  const highest = 1 - (2 * (height - WORDS_HEIGHT - BLADE_FOOT * width)) / height;
  return { ...shot, shift: [shot.shift[0], Math.max(LOW_ON_PHONE, highest)] };
}

export function descent(format: PlazaFormat, plan: Shot, size: StageSize): readonly Shot[] {
  const shots = DESCENT[format];
  return [plan, ...(format === "mobile" ? shots.map((shot) => aboveTheWords(shot, size)) : shots), atTheDoor(AT_THE_DOOR, size)];
}

export const rise = (format: PlazaFormat, plan: Shot): readonly Shot[] => [...RISE[format], plan];
