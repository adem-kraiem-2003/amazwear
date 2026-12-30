import { useSyncExternalStore } from "react";
import type { Category } from "./types";

const neverChanges = () => () => {};

/** The category asked for in the page's address (?category=hoodies), if the shop has it. The page itself stays static. */
export function useAddressCategory(categories: readonly Category[]): Category | undefined {
  const asked = useSyncExternalStore(
    neverChanges,
    () => new URLSearchParams(window.location.search).get("category"),
    () => null,
  );
  return categories.find((category) => category.id === asked);
}
