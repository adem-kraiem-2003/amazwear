import { RYVO_SHAPES, RYVO_VIEWBOX, type RyvoShapeId } from "./ryvo-logo-data";

type Props = {
  shapes: readonly RyvoShapeId[];
  className?: string;
};

export default function RyvoLayer({ shapes, className }: Props) {
  return (
    <svg
      className={className ? `ryvo-layer ${className}` : "ryvo-layer"}
      viewBox={`0 0 ${RYVO_VIEWBOX.width} ${RYVO_VIEWBOX.height}`}
      aria-hidden="true"
      focusable="false"
    >
      {shapes.map((id) => (
        <path key={id} d={RYVO_SHAPES[id]} />
      ))}
    </svg>
  );
}
