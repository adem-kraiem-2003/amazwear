import type { AssetManifest, Campaign } from "../types";
import assets from "./assets.json";

const HOODIE = "/product/ryvo-hoodie";

const campaign: Campaign = {
  id: "cut-at-36",
  title: "Cut at 36°.",
  message: "Black. White. Nothing in between.",
  palette: { ground: "#131313", ink: "#ffffff" },
  assets: assets as AssetManifest,
  hero: {
    media: { mobile: "hero-mobile", desktop: "hero-desktop" },
    link: { label: "See the hoodie", href: HOODIE },
    film: { label: "Watch the film", href: "/film" },
  },
  sequence: {
    title: "One cut, six colours.",
    text: "The RYVO Hoodie, photographed where the sun does the cutting.",
    link: { label: "Choose your colour", href: HOODIE },
    steps: [
      { asset: "ecru", label: "Ecru" },
      { asset: "olive", label: "Olive" },
      { asset: "bottle-green", label: "Bottle Green" },
      { asset: "blue", label: "Blue" },
      { asset: "plum", label: "Plum" },
      { asset: "black", label: "Black" },
    ],
  },
  closing: { asset: "chest", line: "The same name, worn on the chest." },
  featured: ["ryvo-hoodie", "ryvo-arches-hoodie"],
};

export default campaign;
