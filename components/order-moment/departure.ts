import type { CSSProperties } from "react";
import { shiftTo, type Box } from "../../lib/flight";
import { RYVO_STAR, RYVO_VIEWBOX } from "../intro/ryvo-logo-data";
import { RYVO_STAR_BOX } from "../shared/ryvo-star-box";

/** The screen, the order button and the star in it when the order is confirmed, from the corner of the screen. */
export type Departure = { screen: Box; button: Box; star: Box };

const LARGEST_LOGO = 460;
// A phone held sideways has room for the open star too.
const LOGO_ROOM = { width: 0.78, height: 0.6 };
// The star opens to three times its size in the logo.
const STAR_OPENS = 3;
// How far the windows of the letters reach past the logo, so that their leaning sides never cut it: tan(36deg) / 2 of its height.
const OVERHANG = 0.3633;

// Centred on a point, starting on a whole pixel.
function boxAround(x: number, y: number, size: number): Box {
  const [left, top] = [Math.floor(x - size / 2), Math.floor(y - size / 2)];
  return { left, top, width: (x - left) * 2, height: (y - top) * 2 };
}

/**
 * Where the parts of the finished logo rest, and what order-moment.css needs to bring them there.
 * The browser moves every layer to a whole pixel, each on its own, which would pull the letters away from the star: all
 * their boxes start on one.
 */
export function layOut({ screen, button, star }: Departure) {
  const width = Math.round(Math.min(screen.width * LOGO_ROOM.width, screen.height * LOGO_ROOM.height, LARGEST_LOGO));
  const unit = width / RYVO_VIEWBOX.width;
  const height = RYVO_VIEWBOX.height * unit;
  const core = { x: RYVO_STAR.cx * unit, y: RYVO_STAR.cy * unit };
  const logo: Box = { left: Math.round(screen.width / 2 - core.x), top: Math.round(screen.height / 2 - core.y), width, height };

  const starInLogo = RYVO_STAR_BOX.side * unit;
  const openStar = boxAround(core.x, core.y, starInLogo * STAR_OPENS);
  const size = Math.min(openStar.width, openStar.height);
  const rise = shiftTo(button, screen);
  const start = shiftTo({ ...openStar, left: logo.left + openStar.left, top: logo.top + openStar.top }, star);
  const measures = {
    "--logo-width": `${width}px`,
    "--axis": `${Math.round(core.x)}px`,
    "--overhang": `${Math.ceil(height * OVERHANG)}px`,
    "--star": `${size}px`,
    "--star-small": star.width / size,
    "--star-in-logo": starInLogo / size,
    "--star-x": `${start.x}px`,
    "--star-y": `${start.y}px`,
    "--rise-x": `${rise.x}px`,
    "--rise-y": `${rise.y}px`,
    "--wide": screen.width / button.width,
    "--thin": 1 / button.height,
  } as CSSProperties;
  return { logo, openStar, measures };
}
