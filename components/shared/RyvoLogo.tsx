import { RYVO_SHAPES, RYVO_VIEWBOX, type RyvoShapeId } from "@/components/intro/ryvo-logo-data";

export const RYVO_LETTERS: readonly RyvoShapeId[] = ["r-body", "r-foot", "y", "v", "o"];
export const RYVO_LONG_RAYS: readonly RyvoShapeId[] = ["ray-n", "ray-e", "ray-s", "ray-w"];
export const RYVO_SHORT_RAYS: readonly RyvoShapeId[] = ["ray-ne", "ray-se", "ray-sw", "ray-nw"];
export const RYVO_RAYS: readonly RyvoShapeId[] = [...RYVO_LONG_RAYS, ...RYVO_SHORT_RAYS];

const RYVO_MARK: readonly RyvoShapeId[] = [...RYVO_LETTERS, ...RYVO_RAYS];

type Props = {
  className?: string;
  shapes?: readonly RyvoShapeId[];
  title?: string;
};

/**
 * RYVO brand mark. Inherits its colour from `currentColor`, so size it with
 * height/width utilities and colour it with a `text-*` utility.
 */
export default function RyvoLogo({ className, shapes = RYVO_MARK, title }: Props) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${RYVO_VIEWBOX.width} ${RYVO_VIEWBOX.height}`}
      fill="currentColor"
      fillRule="evenodd"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {shapes.map((id) => (
        <path key={id} d={RYVO_SHAPES[id]} />
      ))}
    </svg>
  );
}
