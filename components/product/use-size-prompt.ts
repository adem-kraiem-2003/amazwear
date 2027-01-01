"use client";

import { useRef } from "react";
import { glideTo } from "@/lib/scroll";

/** Takes the shopper to the sizes, for the button that cannot order without one. */
export function useSizePrompt() {
  const sizes = useRef<HTMLDivElement>(null);
  const askForSize = () => {
    sizes.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
    glideTo(sizes.current, "center");
  };
  return { sizes, askForSize };
}
