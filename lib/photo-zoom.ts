type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Box = Size & { left: number; top: number };

/** The scroll position that keeps the touched point under the finger once the photo is large. */
export function scrollUnderFinger(finger: Point, photo: Box, large: Size): { left: number; top: number } {
  return {
    left: ((finger.x - photo.left) / photo.width) * large.width - finger.x,
    top: ((finger.y - photo.top) / photo.height) * large.height - finger.y,
  };
}

/** The transform, from the top left corner, that draws the large photo over the one in the page. */
export function placeOver(photo: Box, large: Box): string {
  return `translate(${photo.left - large.left}px, ${photo.top - large.top}px) scale(${photo.width / large.width})`;
}
