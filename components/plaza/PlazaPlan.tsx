import type { Ref } from "react";
import { RYVO_LETTERS, RYVO_RAYS } from "@/components/shared/RyvoLogo";
import { RYVO_SHAPES, RYVO_STAR, RYVO_VIEWBOX } from "@/components/intro/ryvo-logo-data";
import { BLADE_WIDTH, METRES_PER_UNIT, RAY_REACH, shadowPath } from "./plan";

/** The hour of the drawing that the server sends. The light goes from there to the real hour. */
export const FIRST_HOUR = 15;

type Props = {
  id: string;
  ref?: Ref<SVGSVGElement>;
  hour?: number;
};

/** The plaza seen from above, drawn in the page itself: it is there at once, and stays when the browser can't draw in 3D. */
export default function PlazaPlan({ id, ref, hour = FIRST_HOUR }: Props) {
  const shadow = shadowPath(hour);
  const star = RYVO_RAYS.map((ray) => RYVO_SHAPES[ray]).join("");
  return (
    <svg ref={ref} className="plaza-plan" viewBox={`0 0 ${RYVO_VIEWBOX.width} ${RYVO_VIEWBOX.height}`} aria-hidden="true" focusable="false">
      <clipPath id={id}>
        <path d={shadow} />
      </clipPath>
      <path d={shadow} className="plaza-shade" />
      <path d={star} className="plaza-ink" />
      <path d={star} className="plaza-ink-lit" clipPath={`url(#${id})`} />
      <path
        d={`M${RYVO_STAR.cx} ${RYVO_STAR.cy}v${-RAY_REACH / METRES_PER_UNIT}`}
        className="plaza-blade"
        strokeWidth={BLADE_WIDTH / METRES_PER_UNIT}
      />
      <path d={RYVO_LETTERS.map((letter) => RYVO_SHAPES[letter]).join("")} className="plaza-top" fillRule="evenodd" />
    </svg>
  );
}
