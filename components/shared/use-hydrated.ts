import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/** False while React takes over the server's HTML, then true. A component mounted later, by a link, starts at true. */
export function useHydrated(): boolean {
  return useSyncExternalStore(neverChanges, () => true, () => false);
}
