/** What the camera sees of a garment: the point in the middle, the width of what it takes in, and how it leans. */
export type View = { x: number; y: number; width: number; turn: number };

/** A detail, in shares of the photo of the whole garment. */
export type Place = { x: number; y: number; width: number; height: number; turn?: number };

export type Size = { width: number; height: number };
export type Point = { x: number; y: number };

// Share of the way from one stop to the next during which nothing moves.
const REST = 0.3;
// How far the camera steps back between two close views: the value van Wijk and Nuij found the most natural.
const STEP_BACK = Math.SQRT2;
// How long before the camera arrives on a detail its words are shown. Earlier, it is not whole in the frame yet.
const WORDS_LEAD = 0.2;

const ease = (share: number) => share * share * (3 - 2 * share);
const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Where the camera is along its stops (1.5 is halfway between the second and the third), for the scroll of the section. */
export function stopAt(progress: number, journeys: number): number {
  const position = Math.min(Math.max(progress, 0), 1) * journeys;
  const from = Math.min(Math.floor(position), journeys - 1);
  const share = (position - from - REST / 2) / (1 - REST);
  return from + ease(Math.min(Math.max(share, 0), 1));
}

/** The stop whose words are on screen, for a camera at `stop`. */
export const wordsAt = (stop: number): number => Math.floor(stop + WORDS_LEAD);

/**
 * The view on the way from one to the other, along the path of "Smooth and Efficient Zooming and Panning" (van Wijk and
 * Nuij, 2003): it steps back to cross the garment, at an even speed for the eye.
 */
export function travel(from: View, to: View, share: number): View {
  const turn = mix(from.turn, to.turn, share);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  if (distance < 1) return { x: from.x, y: from.y, width: from.width * (to.width / from.width) ** share, turn };

  const spread = STEP_BACK ** 2;
  const climb = (view: View, side: 1 | -1) => {
    const slope = (to.width ** 2 - from.width ** 2 + side * spread ** 2 * distance ** 2) / (2 * view.width * spread * distance);
    return Math.log(Math.sqrt(slope ** 2 + 1) - slope);
  };
  const [start, end] = [climb(from, 1), climb(to, -1)];
  const at = mix(start, end, share);
  const covered = (from.width * (Math.cosh(start) * Math.tanh(at) - Math.sinh(start))) / (spread * distance);
  return {
    x: mix(from.x, to.x, covered),
    y: mix(from.y, to.y, covered),
    width: (from.width * Math.cosh(start)) / Math.cosh(at),
    turn,
  };
}

/** The view in which a detail of the garment fills `room`, a part of a screen `screenWidth` wide. */
export function viewOf({ x, y, width, height, turn = 0 }: Place, garment: Size, room: Size, screenWidth: number): View {
  const scale = Math.min(room.width / (width * garment.width), room.height / (height * garment.height));
  return { x: x * garment.width, y: y * garment.height, width: screenWidth / scale, turn };
}

/** The CSS transform that brings the middle of a view to `target`, from the top left corner of the garment. */
export function transformOf({ x, y, width, turn }: View, target: Point, screenWidth: number): string {
  return `translate(${target.x}px, ${target.y}px) rotate(${turn}deg) scale(${screenWidth / width}) translate(${-x}px, ${-y}px)`;
}
