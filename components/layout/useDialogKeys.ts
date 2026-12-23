"use client";

import { useEffect, useRef, type RefObject } from "react";
import { trappedFocusIndex } from "@/lib/focus";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Escape closes the panel, Tab stays inside it, and focus goes back to where it was.
export function useDialogKeys(open: boolean, panel: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close.current();
      } else if (event.key === "Tab" && panel.current) {
        event.preventDefault();
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        const current = items.indexOf(document.activeElement as HTMLElement);
        items[trappedFocusIndex(current, items.length, event.shiftKey)]?.focus();
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open, panel]);
}
