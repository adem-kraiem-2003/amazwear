import type { ReactNode } from "react";
import { useId } from "react";
import { FACE, HOOD, outline, ribbing, seams, type HoodieShape } from "@/lib/garment-shape";

type Props = {
  shape: HoodieShape;
  box: { x: number; y: number; width: number; height: number };
  label: string;
  caption: string;
  children?: ReactNode;
};

const GRID_CM = 10;

export default function HoodieDrawing({ shape, box, label, caption, children }: Props) {
  const gridId = useId();
  return (
    <figure className="border border-outline-variant bg-surface-container-lowest">
      <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} className="block h-auto w-full" fill="none" role="img" aria-label={label}>
        <defs>
          <pattern id={gridId} width={GRID_CM} height={GRID_CM} patternUnits="userSpaceOnUse">
            <path d={`M${GRID_CM} 0H0V${GRID_CM}`} className="stroke-surface-container-high" strokeWidth={0.35} />
          </pattern>
        </defs>
        <rect {...box} fill={`url(#${gridId})`} />
        <path d={outline(shape)} className="fill-surface stroke-on-surface" strokeWidth={0.75} strokeLinejoin="round" />
        <path d={ribbing(shape)} className="stroke-outline-variant" strokeWidth={0.3} />
        <path d={seams(shape)} className="stroke-on-surface" strokeWidth={0.4} />
        <path d={HOOD} className="fill-surface stroke-on-surface" strokeWidth={0.75} />
        <path d={FACE} className="fill-surface-container-high stroke-on-surface" strokeWidth={0.4} />
        {children}
      </svg>
      <figcaption className="px-3 pb-2 text-sm text-secondary">{caption}</figcaption>
    </figure>
  );
}
