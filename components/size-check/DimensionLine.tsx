import type { Line } from "@/lib/garment-shape";

type Props = { line: Line; value: string; active: boolean; labelAt: number; onSelect: () => void };

const TICK = 1.8;

// The list under the drawing carries the same choice for keyboards and screen readers.
export default function DimensionLine({ line, value, active, labelAt, onSelect }: Props) {
  const [x1, y1, x2, y2] = line;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const tick = { x: (-(y2 - y1) / length) * TICK, y: ((x2 - x1) / length) * TICK };
  const middle = { x: x1 + (x2 - x1) * labelAt, y: y1 + (y2 - y1) * labelAt };
  const labelWidth = value.length * 2.55 + 4;

  return (
    <g onClick={onSelect} className="cursor-pointer">
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="transparent" strokeWidth={12} />
      <path
        d={`M${x1} ${y1}L${x2} ${y2}M${x1 - tick.x} ${y1 - tick.y}L${x1 + tick.x} ${y1 + tick.y}M${x2 - tick.x} ${y2 - tick.y}L${x2 + tick.x} ${y2 + tick.y}`}
        className={active ? "stroke-primary" : "stroke-outline"}
        strokeWidth={active ? 0.9 : 0.35}
        strokeDasharray={active ? undefined : "1.4 1.2"}
      />
      {active && (
        <>
          <rect x={middle.x - labelWidth / 2} y={middle.y - 3.7} width={labelWidth} height={7.4} className="fill-primary" />
          <text x={middle.x} y={middle.y + 1.7} fontSize={4.8} fontWeight={600} textAnchor="middle" className="fill-on-primary">
            {value}
          </text>
        </>
      )}
    </g>
  );
}
