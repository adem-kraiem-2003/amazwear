import { useMemo } from "react";
import { frame, ownedBody, type HoodieShape } from "@/lib/garment-shape";
import HoodieDrawing from "./HoodieDrawing";
import { useMorphedShape } from "./useMorphedShape";

type Props = {
  shapes: { size: string; shape: HoodieShape }[];
  size: string;
  chest: number;
  length: number;
};

const HOOD_SHOWN = 6;

export default function OwnedComparison({ shapes, size, chest, length }: Props) {
  const target = (shapes.find((entry) => entry.size === size) ?? shapes[0]).shape;
  const shape = useMorphedShape(target);
  const box = useMemo(() => {
    const all = frame(shapes.map((entry) => entry.shape), HOOD_SHOWN);
    const missing = Math.max(0, length + 5 - (all.y + all.height));
    return { ...all, height: all.height + missing };
  }, [shapes, length]);

  return (
    <HoodieDrawing
      shape={shape}
      box={box}
      label={`Your hoodie, dashed, laid over RYVO size ${size}.`}
      caption={`Dashed: yours. Solid: RYVO ${size}`}
    >
      <path d={ownedBody(chest, length, target)} className="stroke-primary" strokeWidth={1.1} strokeDasharray="2.6 1.8" />
    </HoodieDrawing>
  );
}
