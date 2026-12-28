export type DrawerPhase = "closed" | "entering" | "open" | "leaving";

/** Where a drawer goes from `phase`, given whether the shop asks for it. */
export function drawerPhase(phase: DrawerPhase, isAsked: boolean): DrawerPhase {
  if (!isAsked) return phase === "closed" ? "closed" : "leaving";
  if (phase === "closed") return "entering";
  return phase === "leaving" ? "open" : phase;
}
