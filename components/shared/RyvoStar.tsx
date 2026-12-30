import { RYVO_SHAPES, type RyvoShapeId } from "@/components/intro/ryvo-logo-data";
import { RYVO_RAYS } from "./RyvoLogo";
import { RYVO_STAR_BOX } from "./ryvo-star-box";

const { left, top, side } = RYVO_STAR_BOX;

type Props = {
  className?: string;
  shapes?: readonly RyvoShapeId[];
};

/** The star of the RYVO logo on its own, in a square centred on it. Colour it with a `text-*` utility. */
export default function RyvoStar({ className, shapes = RYVO_RAYS }: Props) {
  return (
    <svg
      className={className}
      viewBox={`${left} ${top} ${side} ${side}`}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {shapes.map((id) => (
        <path key={id} d={RYVO_SHAPES[id]} />
      ))}
    </svg>
  );
}
