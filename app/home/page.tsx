import { ViewTransition } from "react";
import type { Metadata } from "next";
import { activeCampaign } from "@/campaigns";
import CampaignDetails from "@/components/campaign/CampaignDetails";
import CampaignHero from "@/components/campaign/CampaignHero";
import CampaignSequence from "@/components/campaign/CampaignSequence";
import CampaignWords from "@/components/campaign/CampaignWords";
import HeaderStage from "@/components/home/HeaderStage";
import HomeFooter from "@/components/home/HomeFooter";
import HomeProducts from "@/components/home/HomeProducts";
import DesktopHeader from "@/components/layout/DesktopHeader";
import MobileHeader from "@/components/layout/MobileHeader";
import PlazaFinale from "@/components/plaza/PlazaFinale";
import PlazaHero from "@/components/plaza/PlazaHero";
import type { PlazaFormat } from "@/components/plaza/shots";
import { getCategories, getProducts } from "@/lib/api";
import { featuredProducts } from "@/lib/featured";
import { HOME_PATH } from "@/lib/routes";
import "@/styles/mobile.css";
import "@/styles/desktop.css";

export const metadata: Metadata = {
  alternates: { canonical: HOME_PATH },
  title: { absolute: "RYVO, streetwear from Tunisia" },
  description: "The RYVO online store. We deliver anywhere in Tunisia, and you pay when it arrives.",
};

const TREES: { format: PlazaFormat; className: string; limit: number }[] = [
  { format: "mobile", className: "home block lg:hidden", limit: 4 },
  { format: "desktop", className: "home hidden lg:block", limit: 6 },
];

// The plaza, the shop and the ending belong to the brand and never change; the three other parts come from campaigns/.
export default async function HomePage() {
  const [products, categories] = await Promise.all([getProducts().catch(() => []), getCategories().catch(() => [])]);
  const campaign = activeCampaign();

  return (
    <ViewTransition default="none">
      {TREES.map(({ format, className, limit }) => (
        <div key={format} className={className}>
          {format === "mobile" ? <MobileHeader /> : <DesktopHeader />}
          <main>
            <PlazaHero format={format} door={campaign && <CampaignHero campaign={campaign} products={products} format={format} />} />
            {campaign && format === "mobile" && <CampaignWords campaign={campaign} products={products} format={format} />}
            <HomeProducts products={featuredProducts(products, campaign?.featured ?? [], limit)} categories={categories} format={format} />
            {campaign && <CampaignSequence campaign={campaign} format={format} />}
            {campaign && <CampaignDetails campaign={campaign} products={products} format={format} />}
            <PlazaFinale format={format} />
          </main>
          <HomeFooter format={format} />
        </div>
      ))}
      {/* Last: it reads what the plaza has just written about itself. */}
      <HeaderStage />
    </ViewTransition>
  );
}
