import type { Campaign } from "./types";
import cutAt36 from "./cut-at-36/campaign";

export const CAMPAIGNS: readonly Campaign[] = [cutAt36];

const NO_CAMPAIGN = "none";
const ACTIVE = cutAt36.id;

/** The campaign on the home page, or null: the page then keeps only what belongs to the brand and to the shop. */
export function activeCampaign(id: string = process.env.NEXT_PUBLIC_CAMPAIGN || ACTIVE): Campaign | null {
  if (id === NO_CAMPAIGN) return null;
  const campaign = CAMPAIGNS.find((candidate) => candidate.id === id);
  if (!campaign) throw new Error(`Unknown campaign "${id}". Known ones: ${CAMPAIGNS.map((known) => known.id).join(", ")}, ${NO_CAMPAIGN}.`);
  return campaign;
}
