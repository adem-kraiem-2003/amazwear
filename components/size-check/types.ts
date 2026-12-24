import type { SizeGuide } from "@/lib/types";

export type SizeCheckProps = {
  guide: SizeGuide;
  selectedSize: string;
  inStock: string[];
  // Empty when the whole product is sold out: no single colour is to blame.
  color: string;
  onChoose: (size: string) => void;
};

export type SizeCheckPanelProps = SizeCheckProps & {
  open: boolean;
  onClose: () => void;
};
