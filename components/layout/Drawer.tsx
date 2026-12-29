"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { drawerPhase, type DrawerPhase } from "./drawer-phase";
import { useDialog } from "./useDialog";

/** Same length as --motion-panel in globals.css. */
const PANEL_MS = 350;

const SIDES = {
  left: "inset-y-0 left-0 -translate-x-full group-data-shown/drawer:translate-x-0",
  right: "inset-y-0 right-0 translate-x-full group-data-shown/drawer:translate-x-0",
  bottom: "inset-x-0 bottom-0 translate-y-full group-data-shown/drawer:translate-y-0",
};

type Props = {
  open: boolean;
  onClose: () => void;
  side: keyof typeof SIDES;
  label: string;
  /** Size and colour of the panel. */
  className: string;
  /** Stays in place above the panel while it slides. */
  still?: ReactNode;
  children: ReactNode;
};

/**
 * A panel that slides over the page. Its content can follow it with `group-data-shown/drawer:` classes.
 * Closing gives the page back at once: the panel leaves on its own, out of reach.
 */
export default function Drawer({ open, onClose, side, label, className, still, children }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<DrawerPhase>("closed");
  const nextPhase = drawerPhase(phase, open);
  if (nextPhase !== phase) setPhase(nextPhase);

  useEffect(() => {
    if (phase === "entering") {
      const frame = requestAnimationFrame(() => {
        // The browser must lay out the closed position once, or there is nothing to slide from.
        dialog.current?.getBoundingClientRect();
        setPhase("open");
      });
      return () => cancelAnimationFrame(frame);
    }
    if (phase === "leaving") {
      const timer = setTimeout(() => setPhase("closed"), PANEL_MS);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  useDialog(phase === "entering" || phase === "open", dialog, onClose);

  if (phase === "closed") return null;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      inert={phase === "leaving"}
      data-shown={phase === "open" ? "" : undefined}
      className="group/drawer fixed inset-0 z-50 overflow-clip outline-none"
    >
      <div
        className="absolute inset-0 touch-none bg-primary/35 opacity-0 transition-opacity duration-panel group-data-shown/drawer:opacity-100"
        onClick={onClose}
      />
      {still}
      <div
        className={`absolute flex flex-col transition-transform duration-panel ease-drawer ${SIDES[side]} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
