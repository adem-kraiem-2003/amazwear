import type { Place } from "../components/campaign/camera";
import type { PlazaFormat } from "../components/plaza/shots";

/** Where an image comes from. It is written in the manifest and never shown as something else. */
export type AssetSource = "photograph" | "film" | "generated" | "3d";

type Asset = {
  /** What a visitor who can't see it should know. */
  alt: string;
  source: AssetSource;
  /** Goes up when the files change: browsers keep them for a year. */
  version: number;
  width: number;
  height: number;
};

/** Files `<name>-<width>.webp`. */
export type ImageAsset = Asset & { kind: "image"; widths: number[] };

/** Files `<name>.<format>`, best one first, without sound and five seconds at most. `still` is its last picture. */
export type VideoAsset = Asset & { kind: "video"; formats: ("webm" | "mp4")[]; still: string };

export type AssetManifest = Record<string, ImageAsset | VideoAsset>;

export type CampaignLink = { label: string; href: string };

/** Real photographs of the garments, close up. Every place is given in shares of the photo of the whole garment. */
export type CampaignDetails = {
  title: string;
  text: string;
  garment: {
    /** The whole garment, cut out: what is around it is transparent. */
    asset: string;
    /** To its product: the name and the price come from the shop. */
    link: CampaignLink;
    /** Closer photos of the same garment, laid where they were taken so that it stays sharp. */
    closeUps: { asset: string; x: number; y: number; width: number }[];
    /** Where the camera goes: `x` and `y` are the middle of the detail, `turn` brings it upright, in degrees. */
    stops: { line: string; place: Place }[];
  };
  /** The photo of another garment that covers the first one at the end. */
  last?: { asset: string; line: string; link: CampaignLink };
};

export type Campaign = {
  /** Also the folder of its files: public/media/campaigns/<id>/. */
  id: string;
  title: string;
  message: string;
  palette: { ground: string; ink: string };
  assets: AssetManifest;
  /** `media`: for each screen, a clip or a picture. */
  hero: { media: Record<PlazaFormat, string>; link: CampaignLink; film?: CampaignLink };
  /** Photos taken from the same place, uncovered one after the other. */
  sequence?: { title: string; text: string; link: CampaignLink; steps: { asset: string; label: string }[] };
  details?: CampaignDetails;
  /** Products shown first on the home page, by address. The others follow, new ones first. */
  featured: string[];
};
