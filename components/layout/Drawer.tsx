"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useDialog } from "./useDialog";

/** Same length as --motion-panel in globals.css. */
const PANEL_MS = 350;

const SIDES = {
  left: "inset-y-0 left-0 -translate-x-full drawer-shown:translate-x-0",
  right: "inset-y-0 right-0 translate-x-full drawer-shown:translate-x-0",
  bottom: "inset-x-0 bottom-0 translate-y-full drawer-shown:translate-y-0",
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
 * A panel that slides over the page. Its content can follow it with `drawer-shown:` classes.
 * Closing gives the page back at once: the panel leaves on its own, out of reach.
 */
export default function Drawer({ open, onClose, side, label, className, still, children }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    if (open === isMounted) return;
    if (open) {
      // The button answers the finger first: building the panel takes longer than drawing that.
      const frame = requestAnimationFrame(() => setIsMounted(true));
      return () => cancelAnimationFrame(frame);
    }
    const timer = setTimeout(() => setIsMounted(false), PANEL_MS);
    return () => clearTimeout(timer);
  }, [open, isMounted]);

  useLayoutEffect(() => {
    // The browser must lay out the closed position once, or there is nothing to slide from.
    dialog.current?.getBoundingClientRect();
    dialog.current?.toggleAttribute("data-shown", open);
  }, [open, isMounted]);

  useDialog(open && isMounted, dialog, onClose);

  if (!isMounted) return null;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      inert={!open}
      className="fixed inset-0 z-50 overflow-clip outline-none"
    >
      <div
        className="absolute inset-0 touch-none bg-primary/35 opacity-0 transition-opacity duration-panel drawer-shown:opacity-100"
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
