import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let shown: string | null = null;

/** The look the visitor went to, or null while the campaign shows its own. The words about it follow. */
export function showLook(label: string | null): void {
  if (label === shown) return;
  shown = label;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useLook = (): string | null => useSyncExternalStore(subscribe, () => shown, () => null);
