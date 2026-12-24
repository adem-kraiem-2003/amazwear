import { hoodieShape, type HoodieShape } from "@/lib/garment-shape";
import type { SizeGuide } from "@/lib/types";

// Only the hoodie has a drawing, and only when every size is fully measured: nothing is drawn from a guess.
export function hoodieShapes(guide: SizeGuide): { size: string; shape: HoodieShape }[] | null {
  if (guide.garment !== "hoodie") return null;
  const shapes = guide.sizes.flatMap(({ size, values }) => {
    const shape = hoodieShape(values);
    return shape ? [{ size, shape }] : [];
  });
  return shapes.length === guide.sizes.length ? shapes : null;
}
