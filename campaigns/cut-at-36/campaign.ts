import type { AssetManifest, Campaign } from "../types";
import assets from "./assets.json";

const HOODIE = "/product/ryvo-hoodie";
const ARCHES_HOODIE = "/product/ryvo-arches-hoodie";

const campaign: Campaign = {
  id: "cut-at-36",
  title: "Black. White. Nothing in between.",
  message: "The RYVO Hoodie in black.",
  palette: { ground: "#131313", ink: "#ffffff" },
  assets: assets as AssetManifest,
  hero: {
    media: { mobile: "hero-mobile", desktop: "hero-desktop" },
    link: { label: "See the hoodie", href: HOODIE },
    film: { label: "Watch the film", href: "/" },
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
    photos: [
      { asset: "arches-back", line: "The back of the Arches Hoodie.", href: ARCHES_HOODIE },
      { asset: "sleeve", line: "There's a painting sewn on the sleeve of the RYVO Hoodie.", href: HOODIE },
      { asset: "embroidery", line: "The name and the star are embroidered.", href: HOODIE },
    ],
  },
  featured: ["ryvo-hoodie", "ryvo-arches-hoodie"],
};

export default campaign;
