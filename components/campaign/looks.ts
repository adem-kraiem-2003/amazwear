import { SLANT, cutShape, cutTop } from "./cut";

/** The end of a wall and the shadow it casts, from Blender (scripts/looks). `width` is a share of its height. */
export const WALL_END = { src: "/media/plaza/wall-end.webp?v=1", width: 0.16 };

export const PEEK_MS = 1100;
const PEEK_SHARE = 0.16;

/** How far look `index` (from 1) has come over the one before it, once the swipe is at `position`. */
export function lookShare(position: number, index: number): number {
  return Math.min(1, Math.max(0, position - index + 1));
}

/** The edge of the look that comes in. It starts further than the frame: the end of the wall goes in front of it. */
export function edgeAt(share: number, width: number, height: number): { top: number; shape: string } {
  const room = (height * WALL_END.width) / (width + height * SLANT);
  const away = share * (1 + room) - room;
  return { top: cutTop(away, width, height), shape: cutShape(away, width, height) };
}

/** Added to the position for a moment: a corner of the next look comes in and leaves, to say that there is one. */
export function peekShift(elapsed: number): number {
  if (elapsed <= 0 || elapsed >= PEEK_MS) return 0;
  return PEEK_SHARE * Math.sin((Math.PI * elapsed) / PEEK_MS) ** 2;
}
