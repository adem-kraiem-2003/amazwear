"use client";

import Link from "next/link";
import { shopLinks } from "@/lib/routes";
import { useAddress } from "@/lib/use-address-category";
import { useShopCategories } from "./shop-categories";

export default function DesktopShopNav() {
  const categories = useShopCategories();
  const address = useAddress();
  return (
    <nav aria-label="Shop" className="hidden md:flex items-center gap-6">
      {shopLinks(categories).map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === address ? "page" : undefined}
          className="whitespace-nowrap font-label-sm text-label-sm uppercase tracking-widest pb-1 border-b border-transparent text-secondary transition-colors hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
