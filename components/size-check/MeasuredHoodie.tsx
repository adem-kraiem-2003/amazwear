import { useMemo } from "react";
import { dimensionLines, frame, hoodieShape, outline, type HoodieShape } from "@/lib/garment-shape";
import { formatMeasure, MEASURES, valuesOf, type Unit } from "@/lib/size-check";
import type { SizeGuide } from "@/lib/types";
import DimensionLine from "./DimensionLine";
import HoodieDrawing from "./HoodieDrawing";
import { useMorphedShape } from "./useMorphedShape";

type Props = {
  guide: SizeGuide;
  shapes: { size: string; shape: HoodieShape }[];
  size: string;
  measure: string;
  unit: Unit;
  onMeasure: (measure: string) => void;
};

// The length runs past the chest line, so its label sits lower to stay readable.
const LABEL_AT: Record<string, number> = { length: 0.68 };

export default function MeasuredHoodie({ guide, shapes, size, measure, unit, onMeasure }: Props) {
  const values = valuesOf(guide, size);
  const target = useMemo(() => hoodieShape(values) ?? shapes[0].shape, [values, shapes]);
  const shape = useMorphedShape(target);
  const box = useMemo(() => frame(shapes.map((entry) => entry.shape)), [shapes]);
  const lines = dimensionLines(shape);
  const drawnLast = [...guide.measures.filter((key) => key !== measure), measure].filter((key) => key in lines);

  return (
    <HoodieDrawing
      shape={shape}
      box={box}
      label={`Hoodie in size ${size}, drawn to scale. ${MEASURES[measure].name}: ${formatMeasure(values[measure], unit)}.`}
      caption={`1 square = ${formatMeasure(10, unit)}${shapes.length > 1 ? ". Thin lines: the other sizes" : ""}`}
    >
      {shapes
        .filter((entry) => entry.size !== size)
        .map((entry) => (
          <path key={entry.size} d={outline(entry.shape)} className="stroke-outline" strokeWidth={0.3} strokeOpacity={0.6} />
        ))}
      {drawnLast.map((key) => (
        <DimensionLine
          key={key}
          line={lines[key]}
          value={formatMeasure(values[key], unit)}
          active={key === measure}
          labelAt={LABEL_AT[key] ?? 0.5}
          onSelect={() => onMeasure(key)}
        />
      ))}
    </HoodieDrawing>
  );
}
