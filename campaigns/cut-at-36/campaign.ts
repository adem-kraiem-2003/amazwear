import { LOOK, type AssetManifest, type Campaign } from "../types";
import assets from "./assets.json";

const HOODIE = "/product/ryvo-hoodie";
const ARCHES_HOODIE = "/product/ryvo-arches-hoodie";

const look = (label: string, name: string) => ({ label, pictures: { mobile: `look-${name}-mobile`, desktop: `look-${name}-desktop` } });

const campaign: Campaign = {
  id: "cut-at-36",
  title: "Black. White. Nothing in between.",
  message: `The RYVO Hoodie in ${LOOK}.`,
  palette: { ground: "#131313", ink: "#ffffff" },
  assets: assets as AssetManifest,
  hero: {
    media: { mobile: "hero-mobile", desktop: "hero-desktop" },
    link: { label: "See the hoodie", href: HOODIE },
    film: { label: "Watch the film", href: "/" },
    // Test pictures, recoloured from the clip (campaigns/README.md): photos take their place.
    looks: {
      title: "Colour of the hoodie",
      first: "Black",
      others: [look("Ecru", "ecru"), look("Olive", "olive"), look("Bottle Green", "bottle-green"), look("Blue", "blue"), look("Plum", "plum")],
    },
  },
  sequence: {
    title: "The RYVO Hoodie in six colours.",
    text: "Same embroidery, same painting on the sleeve. Only the colour changes.",
    link: { label: "Pick a colour", href: HOODIE },
    steps: [
      { asset: "ecru", label: "Ecru" },
      { asset: "olive", label: "Olive" },
      { asset: "bottle-green", label: "Bottle Green" },
      { asset: "blue", label: "Blue" },
      { asset: "plum", label: "Plum" },
      { asset: "black", label: "Black" },
    ],
  },
  details: {
    title: "Up close.",
    text: "The print covers the hood, the shoulder and the sleeve.",
    garment: {
      asset: "hoodie",
      link: { label: "See the hoodie", href: HOODIE },
      closeUps: [
        { asset: "hoodie-painting", x: 0.0237, y: 0.4127, width: 0.2761 },
        { asset: "hoodie-embroidery", x: 0.558, y: 0.398, width: 0.1804 },
      ],
      stops: [
        { line: "The name and the star are embroidered.", place: { x: 0.624, y: 0.463, width: 0.15, height: 0.1, turn: -5.5 } },
        { line: "There's a painting sewn on the sleeve.", place: { x: 0.156, y: 0.541, width: 0.2, height: 0.27, turn: 30 } },
      ],
    },
    last: { asset: "arches-back", line: "The back of the Arches Hoodie.", link: { label: "See the Arches Hoodie", href: ARCHES_HOODIE } },
  },
  featured: ["ryvo-hoodie", "ryvo-arches-hoodie"],
};

export default campaign;
