// The image shown when a link to the shop is shared: the plaza seen from above, in the page's own drawing.
// node scripts/plaza/link-preview.mjs [hour]
import sharp from "sharp";
import { loadTs } from "../load-ts.mjs";

const SIZE = { width: 1200, height: 630 };
const LOGO_WIDTH = 860;
const HOUR = Number(process.argv[2] ?? 14.5);

const at = (path) => new URL(`../../${path}`, import.meta.url);
const { shadowPath } = await loadTs(at("components/plaza/plan.ts"));
const { RYVO_SHAPES, RYVO_VIEWBOX } = await loadTs(at("components/intro/ryvo-logo-data.ts"));

const shapes = (isRay) => Object.entries(RYVO_SHAPES).flatMap(([name, path]) => (name.startsWith("ray") === isRay ? path : [])).join("");
const scale = LOGO_WIDTH / RYVO_VIEWBOX.width;
const [left, top] = [(SIZE.width - LOGO_WIDTH) / 2, (SIZE.height - RYVO_VIEWBOX.height * scale) / 2];
const shadow = shadowPath(HOUR);

const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}">
  <clipPath id="shade"><path d="${shadow}"/></clipPath>
  <rect width="100%" height="100%" fill="#ececec"/>
  <g transform="translate(${left} ${top}) scale(${scale})">
    <path d="${shadow}" fill="#202020"/>
    <path d="${shapes(true)}" fill="#040404"/>
    <path d="${shapes(true)}" fill="#f0f0f0" clip-path="url(#shade)"/>
    <path d="${shapes(false)}" fill="#fff" fill-rule="evenodd"/>
  </g>
</svg>`;

await sharp(Buffer.from(picture)).jpeg({ quality: 88 }).toFile("app/opengraph-image.jpg");
