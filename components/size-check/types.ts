import type { Color, SizeGuide } from "@/lib/types";

export type SizeCheckProps = {
  guide: SizeGuide;
  inStock: string[];
  // Empty when the whole product is sold out: no single colour is to blame.
  color: string;
  colorsWith: (size: string) => Color[];
  onChoose: (size: string, color?: string) => void;
};

export type SizeCheckPanelProps = SizeCheckProps & {
  open: boolean;
  onClose: () => void;
};
