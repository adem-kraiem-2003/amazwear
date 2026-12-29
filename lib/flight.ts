export type Box = { left: number; top: number; width: number; height: number };

const middle = ({ left, top, width, height }: Box) => ({ x: left + width / 2, y: top + height / 2 });

/** What brings the middle of one box onto the middle of another. */
export function shiftTo(from: Box, to: Box): { x: number; y: number } {
  const [start, end] = [middle(from), middle(to)];
  return { x: end.x - start.x, y: end.y - start.y };
}

/** What lays one box over another, from its top left corner. A single scale: nothing is ever stretched. */
export function flightTo(from: Box, to: Box): { x: number; y: number; scale: number } {
  return { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width };
}
