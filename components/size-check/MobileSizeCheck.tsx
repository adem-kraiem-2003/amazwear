"use client";

import Drawer from "@/components/layout/Drawer";
import SizeCheck from "./SizeCheck";
import type { SizeCheckPanelProps } from "./types";

export default function MobileSizeCheck({ open, onClose, ...check }: SizeCheckPanelProps) {
  // Always tall, so the fields and the answer stay above the phone's keyboard.
  return (
    <Drawer open={open} onClose={onClose} side="bottom" label="Size Check" className="h-[92dvh] bg-background">
      <SizeCheck {...check} onClose={onClose} />
    </Drawer>
  );
}
