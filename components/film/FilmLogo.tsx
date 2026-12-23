import { RYVO_SHAPES, RYVO_VIEWBOX, type RyvoShapeId } from "@/components/intro/ryvo-logo-data";

export const LOGO_LETTERS: readonly RyvoShapeId[] = ["r-body", "r-foot", "y", "v", "o"];
export const LOGO_RAYS: readonly RyvoShapeId[] = [
  "ray-n", "ray-e", "ray-s", "ray-w", "ray-ne", "ray-se", "ray-sw", "ray-nw",
];

type Props = {
  shapes?: readonly RyvoShapeId[];
  className?: string;
};

export default function FilmLogo({ shapes = [...LOGO_LETTERS, ...LOGO_RAYS], className }: Props) {
  return (
    <svg
      className={className}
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
