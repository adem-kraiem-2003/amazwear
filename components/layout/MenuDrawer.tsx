"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { COLLECTION_PATH, FILM_PATH, shopLinks } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";
import Drawer from "./Drawer";
import MenuIcon from "./MenuIcon";
import { useShopCategories } from "./shop-categories";

export default function MenuDrawer() {
  const menuOpen = useCartStore((s) => s.menuOpen);
  const setMenuOpen = useCartStore((s) => s.setMenuOpen);
  const close = () => setMenuOpen(false);
  const navLinks = [...shopLinks(useShopCategories()), { href: FILM_PATH, label: "The film" }];

  // On a phone no link on screen leads to the shop, so nothing would fetch it before this menu is opened.
  const router = useRouter();
  useEffect(() => router.prefetch(COLLECTION_PATH), [router]);

  // Drawn exactly over the page's own header: the panel slides under it, and the menu button becomes the close button.
  const header = (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-margin-mobile text-primary">
      <button
        type="button"
        aria-label="Close menu"
        className="pointer-events-auto -ml-2.5 flex size-11 items-center justify-center transition-transform active:scale-90"
        onClick={close}
      >
        <MenuIcon />
      </button>
      <RyvoLogo className="h-12 w-auto" title="RYVO" />
      <span className="-mr-2.5 size-11" />
    </div>
  );

  return (
    <Drawer
      open={menuOpen}
      onClose={close}
      side="left"
      label="Menu"
      className="w-[85%] max-w-[320px] bg-surface-container-lowest"
      still={header}
    >
      <nav className="mt-16 flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-margin-mobile pt-10">
        {navLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="group flex items-center justify-between py-1.5 font-display-lg-mobile text-display-lg-mobile text-primary transition-colors hover:text-secondary"
            onClick={close}
          >
            <span>{link.label}</span>
            <PhosphorIcon icon="arrow_forward" className="hidden -translate-x-4 opacity-0 transition-[opacity,translate] group-hover:translate-x-0 group-hover:opacity-100 [@media(hover:hover)]:block" />
          </Link>
        ))}
      </nav>
    </Drawer>
  );
}
