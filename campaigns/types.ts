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

export type CampaignPhoto = { asset: string; line: string; href: string };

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
  /** Real photographs of the garments, close up: a large one, a narrow one, then a wide one. */
  details?: { title: string; photos: [CampaignPhoto, CampaignPhoto, CampaignPhoto] };
  /** Products shown first on the home page, by address. The others follow, new ones first. */
  featured: string[];
};
