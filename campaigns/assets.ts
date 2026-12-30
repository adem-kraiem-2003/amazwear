import type { Campaign, ImageAsset, VideoAsset } from "./types";

const folderOf = (campaign: Campaign) => `/media/campaigns/${campaign.id}`;

function assetOf(campaign: Campaign, name: string) {
  const asset = campaign.assets[name];
  if (!asset) throw new Error(`Campaign "${campaign.id}" has no asset called "${name}".`);
  return asset;
}

export type CampaignImage = { src: string; srcSet: string; alt: string; width: number; height: number };

export function campaignImage(campaign: Campaign, name: string): CampaignImage {
  const asset = assetOf(campaign, name);
  if (asset.kind !== "image") throw new Error(`"${name}" is not an image of campaign "${campaign.id}".`);
  const { alt, widths, width, height, version }: ImageAsset = asset;
  const url = (size: number) => `${folderOf(campaign)}/${name}-${size}.webp?v=${version}`;
  return {
    src: url(widths[Math.min(1, widths.length - 1)]),
    srcSet: widths.map((size) => `${url(size)} ${size}w`).join(", "),
    alt,
    width,
    height,
  };
}

export type CampaignClip = { sources: { src: string; type: string }[]; still: CampaignImage };

export function campaignClip(campaign: Campaign, name: string): CampaignClip {
  const asset = assetOf(campaign, name);
  if (asset.kind !== "video") throw new Error(`"${name}" is not a clip of campaign "${campaign.id}".`);
  const { formats, version, still }: VideoAsset = asset;
  return {
    sources: formats.map((format) => ({ src: `${folderOf(campaign)}/${name}.${format}?v=${version}`, type: `video/${format}` })),
    still: campaignImage(campaign, still),
  };
}
