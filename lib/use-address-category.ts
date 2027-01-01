import { useState, useSyncExternalStore } from "react";
import type { Category } from "./types";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The router has no event of its own: AddressWatch calls this when the query changes. */
export function announceAddressChange() {
  listeners.forEach((listener) => listener());
}

/** The path and query on screen, for a menu that marks where the shopper is. Empty on the server. */
export function useAddress(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.pathname + window.location.search,
    () => "",
  );
}

/**
 * The category asked for in the page's address (?category=hoodies), if the shop has it. The page itself stays static.
 * `onNewAddress` drops what was chosen on the page for the category asked before.
 */
export function useAddressCategory(categories: readonly Category[], onNewAddress: () => void): Category | undefined {
  const asked = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get("category"),
    () => null,
  );
  const [shown, setShown] = useState(asked);
  if (asked !== shown) {
    setShown(asked);
    onNewAddress();
  }
  return categories.find((category) => category.id === asked);
}
