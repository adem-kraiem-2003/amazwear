"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import CartButton from "./CartButton";
import { COLLECTION_PATH } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";

type Props = {
  search?: {
    value: string;
    onChange: (value: string) => void;
  };
};

export default function DesktopHeader({ search }: Props) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      id="main-header"
      className={`[view-transition-name:site-header] w-full top-0 bg-surface z-50 sticky transition-[box-shadow,background-color,backdrop-filter] duration-300 ${
        scrolled ? "shadow-sm bg-surface/95 backdrop-blur-md" : ""
      }`}
    >
      <div className="flex justify-between items-center w-full px-margin-desktop py-6 max-w-[1440px] mx-auto">
        <div className="flex-1 flex items-center">
          {search && (
            <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full max-w-64">
              <label className="flex items-center pb-1 border-b border-transparent focus-within:border-primary transition-colors duration-200 cursor-text">
                <PhosphorIcon icon="search" className="text-secondary mr-2 flex-shrink-0" />
                <input
                  type="search"
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                  aria-label="Search collection"
                  placeholder="Search"
                  className="bg-transparent border-none outline-none text-body-md font-body-md w-full placeholder-secondary focus:ring-0"
                />
              </label>
            </form>
          )}
        </div>
        <div className="flex-1 flex justify-center">
          <Link href={COLLECTION_PATH} className="flex items-center text-primary">
            <span className="[view-transition-name:ryvo-logo]">
              <RyvoLogo className="h-16 w-auto" title="RYVO" />
            </span>
          </Link>
        </div>
        <div className="flex-1 flex justify-end items-center gap-8">
          <nav className="hidden md:flex items-center gap-6">
            <Link href={COLLECTION_PATH} className="font-label-sm text-label-sm uppercase tracking-widest text-secondary pb-1 hover:text-primary transition-colors duration-200">New In</Link>
            <Link href={COLLECTION_PATH} className="font-label-sm text-label-sm uppercase tracking-widest text-primary border-b border-primary pb-1 hover:text-primary transition-colors duration-200">Ready to Wear</Link>
          </nav>
          <CartButton className="-mx-2.5 flex size-11 items-center justify-center text-primary transition-[transform,opacity] hover:opacity-70 active:scale-90" />
        </div>
      </div>
    </header>
  );
}
