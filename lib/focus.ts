export function trappedFocusIndex(current: number, count: number, backwards: boolean): number {
  if (count === 0) return -1;
  if (current === -1) return backwards ? count - 1 : 0;
  return (current + (backwards ? -1 : 1) + count) % count;
}
