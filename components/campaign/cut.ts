const SLANT = Math.tan((36 * Math.PI) / 180);
// Each photo is seen whole for a moment before the next one starts to cover it.
const REST = 0.35;

/** How far photo `index` (from 0) has come over the one before it, for the whole scroll of the section. */
export function cutShare(progress: number, index: number, count: number): number {
  const share = (progress * count - index - REST / 2) / (1 - REST);
  return Math.min(1, Math.max(0, share));
}

/** The visible part of a photo that comes in from the right behind an edge at 36°, as a CSS clip-path. */
export function cutShape(share: number, width: number, height: number): string {
  if (share >= 1) return "none";
  const lean = height * SLANT;
  const top = Math.round((1 - share) * (width + lean));
  return `polygon(${top}px 0, ${width + lean}px 0, ${width + lean}px ${height}px, ${Math.round(top - lean)}px ${height}px)`;
}
