import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@/styles/globals.css";
import "@/styles/page-transitions.css";
import Drawers from "@/components/layout/Drawers";
import { CategoriesProvider } from "@/components/layout/shop-categories";
import { getCategories } from "@/lib/api";
import PageChange from "@/components/layout/PageChange";
import OrderMomentHost from "@/components/order-moment/OrderMomentHost";
import BrandIntro from "@/components/intro/BrandIntro";
import { INTRO_BOOT_SCRIPT } from "@/components/intro/intro-boot";
import { FILM_BOOT_SCRIPT } from "@/components/film/film-boot";
import { PLAZA_BOOT_SCRIPT } from "@/components/plaza/plaza-boot";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Without the API the menus keep "Shop all".
  const categories = await getCategories().catch(() => []);

  return (
    <html lang="en" className="light h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Static constant, no user input: must run before first paint to decide whether the intro plays. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        {/* Static constant, no user input: picks the film or its still before first paint (kept across client navigations). */}
        <script dangerouslySetInnerHTML={{ __html: FILM_BOOT_SCRIPT }} />
        {/* Static constant, no user input: day or night on the plaza, in 3D or still, before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: PLAZA_BOOT_SCRIPT }} />
      </head>
      <body className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
        <BrandIntro />
        <CategoriesProvider categories={categories}>
          {children}
          <Drawers />
        </CategoriesProvider>
        <PageChange />
        <OrderMomentHost />
      </body>
    </html>
  );
}
