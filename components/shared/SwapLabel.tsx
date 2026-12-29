import type { ReactNode } from "react";

const LABEL = "col-start-1 row-start-1 flex items-center gap-2 transition-[translate,opacity]";

type Props = {
  isSwapped: boolean;
  /** Takes the place of the label once swapped. */
  next: ReactNode;
  children: ReactNode;
};

/** Two labels in one place: the button keeps its size, and only the one on screen is read out. */
export default function SwapLabel({ isSwapped, next, children }: Props) {
  return (
    <span className="grid place-items-center">
      <span aria-hidden={isSwapped} className={`${LABEL} ${isSwapped ? "-translate-y-2 opacity-0" : ""}`}>{children}</span>
      <span aria-hidden={!isSwapped} className={`${LABEL} ${isSwapped ? "" : "translate-y-2 opacity-0"}`}>{next}</span>
    </span>
  );
}
