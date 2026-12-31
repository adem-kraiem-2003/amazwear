export const SLANT = Math.tan((36 * Math.PI) / 180);
// Each photo is seen whole for a moment before the next one starts to cover it.
const REST = 0.35;

/** How far photo `index` (from 0) has come over the one before it, for the whole scroll of the section. */
export function cutShare(progress: number, index: number, count: number): number {
  const share = (progress * count - index - REST / 2) / (1 - REST);
  return Math.min(1, Math.max(0, share));
}

/** Where that edge meets the top of the frame. */
export const cutTop = (share: number, width: number, height: number): number => Math.round((1 - share) * (width + height * SLANT));

/** The visible part of a photo that comes in from the right behind an edge at 36°, as a CSS clip-path. */
export function cutShape(share: number, width: number, height: number): string {
  if (share >= 1) return "none";
  const lean = height * SLANT;
  const top = cutTop(share, width, height);
  return `polygon(${top}px 0, ${width + lean}px 0, ${width + lean}px ${height}px, ${Math.round(top - lean)}px ${height}px)`;
}

export type Edge = { top: number; bottom: number };

// The edge of the window crosses this point of the screen once it is in place.
const EDGE_AT = { x: 0.58, y: 0.55 };

/** The right side of a window that leans like the logo: out of the screen at 0, in its place at 1. */
export function windowEdge(width: number, height: number, share: number): Edge {
  const lean = height * SLANT;
  const [open, closed] = [width + lean, width * EDGE_AT.x + lean * EDGE_AT.y];
  const top = Math.round(open + (closed - open) * share);
  return { top, bottom: Math.round(top - lean) };
}

/** What is seen through the window, as a CSS clip-path. */
export function windowShape({ top, bottom }: Edge, height: number): string {
  return `polygon(0 0, ${top}px 0, ${bottom}px ${height}px, 0 ${height}px)`;
}
