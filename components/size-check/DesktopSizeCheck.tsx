"use client";

import Drawer from "@/components/layout/Drawer";
import SizeCheck from "./SizeCheck";
import type { SizeCheckPanelProps } from "./types";

export default function DesktopSizeCheck({ open, onClose, ...check }: SizeCheckPanelProps) {
  return (
    <Drawer open={open} onClose={onClose} side="right" label="Size Check" className="w-[460px] bg-background">
      <SizeCheck {...check} onClose={onClose} />
    </Drawer>
  );
}
