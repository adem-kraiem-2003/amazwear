import type { CampaignImage } from "@/campaigns/assets";
import type { PlazaFormat } from "@/components/plaza/shots";

const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// Both trees are in the page: in the hidden one the source swaps the photo for a blank pixel, so it is never downloaded.
const OTHER_TREE: Record<PlazaFormat, string> = {
  desktop: "not all and (min-width: 64rem)",
  mobile: "(min-width: 64rem)",
};

type Props = {
  image: CampaignImage;
  format: PlazaFormat;
  sizes: string;
  className?: string;
  loading?: "lazy" | "eager";
};

export default function CampaignPicture({ image: { src, srcSet, alt, width, height }, format, sizes, className, loading = "lazy" }: Props) {
  return (
    <picture>
      <source media={OTHER_TREE[format]} srcSet={BLANK_PIXEL} />
      <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height} className={className} loading={loading} decoding="async" />
    </picture>
  );
}
