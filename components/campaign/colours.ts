import type { CSSProperties } from "react";
import type { Campaign } from "@/campaigns/types";

export const campaignColours = ({ palette }: Campaign) =>
  ({ "--campaign-ground": palette.ground, "--campaign-ink": palette.ink }) as CSSProperties;
