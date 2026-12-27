"use client";

import { useId, useRef } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useDialogKeys } from "@/components/layout/useDialogKeys";
import SizeCheck from "./SizeCheck";
import type { SizeCheckPanelProps } from "./types";

export default function DesktopSizeCheck({ open, onClose, onChoose, ...check }: SizeCheckPanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const slide = useReducedMotion() ? 0 : "100%";
  useDialogKeys(open, panel, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <m.div
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <m.div
            ref={panel}
            tabIndex={-1}
            className="relative flex h-full w-[460px] flex-col border-l border-outline-variant bg-background outline-none"
            initial={{ x: slide, opacity: slide ? 1 : 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: slide, opacity: slide ? 1 : 0 }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          >
            <SizeCheck {...check} titleId={titleId} onClose={onClose} onChoose={onChoose} />
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
