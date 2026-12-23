"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CartButton from "./CartButton";
import { COLLECTION_PATH } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";

export default function DesktopHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      id="main-header"
      className={`w-full top-0 bg-surface z-50 sticky transition-[box-shadow,background-color,backdrop-filter] duration-300 ${
        scrolled ? "shadow-sm bg-surface/95 backdrop-blur-md" : ""
      }`}
    >
      <div className="flex justify-between items-center w-full px-margin-desktop py-6 max-w-[1440px] mx-auto">
        <div className="flex-1" />
        <div className="flex-1 flex justify-center">
          <Link href={COLLECTION_PATH} className="flex items-center text-primary">
            <RyvoLogo className="h-16 w-auto" title="RYVO" />
          </Link>
        </div>
        <div className="flex-1 flex justify-end items-center gap-8">
          <nav className="hidden md:flex items-center gap-6">
            <Link href={COLLECTION_PATH} className="font-label-sm text-label-sm uppercase tracking-widest text-secondary pb-1 hover:text-primary transition-colors duration-200">New In</Link>
            <Link href={COLLECTION_PATH} className="font-label-sm text-label-sm uppercase tracking-widest text-primary border-b border-primary pb-1 hover:text-primary transition-colors duration-200">Ready to Wear</Link>
          </nav>
          <CartButton className="text-primary hover:opacity-70 scale-98 active:scale-95 transition-transform" />
        </div>
      </div>
    </header>
  );
}
