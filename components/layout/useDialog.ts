"use client";

import { useEffect, useRef, type RefObject } from "react";
import { trappedFocusIndex } from "@/lib/focus";
import { lockPage } from "@/lib/scroll";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Escape closes the panel, Tab stays inside it, the page behind stands still, and focus goes back to where it was.
export function useDialog(open: boolean, panel: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const releasePage = lockPage();
    panel.current?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close.current();
      } else if (event.key === "Tab" && panel.current) {
        event.preventDefault();
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => !item.closest("[inert]"));
        const current = items.indexOf(document.activeElement as HTMLElement);
        items[trappedFocusIndex(current, items.length, event.shiftKey)]?.focus();
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      releasePage();
      opener?.focus({ preventScroll: true });
    };
  }, [open, panel]);
}
