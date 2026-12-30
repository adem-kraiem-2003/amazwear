import { RYVO_STAR } from "../intro/ryvo-logo-data";

// From the centre of the star to the tip of its long rays.
const REACH = 68.28;

/** The square the star takes in the logo, in the logo's own units. */
export const RYVO_STAR_BOX = { left: RYVO_STAR.cx - REACH, top: RYVO_STAR.cy - REACH, side: REACH * 2 } as const;
