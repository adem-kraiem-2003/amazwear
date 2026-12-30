import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { onPlazaHour } from "./hour-store";
import type { PlazaFormat } from "./shots";
import type { PlazaScene } from "./stage";

export type PlazaMode = "live" | "still";

const START_WITHIN_MS = 1500;
// Tailwind's `lg`, where the page changes tree.
const DESKTOP_MEDIA = "(min-width: 64rem)";

function subscribeToWidth(onChange: () => void): () => void {
  const query = window.matchMedia(DESKTOP_MEDIA);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Both trees are in the page: only the one on screen comes alive. */
export function useIsShown(format: PlazaFormat): boolean {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(DESKTOP_MEDIA).matches === (format === "desktop"),
    () => false,
  );
}

function subscribeToMode(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-plaza"] });
  return () => observer.disconnect();
}

/** null on the server and while the page comes alive. */
export function usePlazaMode(): PlazaMode | null {
  return useSyncExternalStore(
    subscribeToMode,
    () => (document.documentElement.dataset.plaza === "live" ? "live" : "still"),
    () => null,
  );
}

const showStill = () => {
  document.documentElement.dataset.plaza = "still";
};

function whenIdle(work: () => void): () => void {
  if (!("requestIdleCallback" in window)) {
    const timer = setTimeout(work, 200);
    return () => clearTimeout(timer);
  }
  const id = window.requestIdleCallback(work, { timeout: START_WITHIN_MS });
  return () => window.cancelIdleCallback(id);
}

/** Runs the scene of the tree that is on screen, once the page has nothing more urgent to do. */
export function usePlaza(host: RefObject<HTMLElement | null>, isLive: boolean, sceneOf: (host: HTMLElement) => Omit<PlazaScene, "onLost"> | null): void {
  useEffect(() => {
    const element = host.current;
    if (!isLive || !element) return;
    let stop = () => {};
    let isGone = false;

    const start = async () => {
      const { runScene } = await import("./stage");
      const scene = sceneOf(element);
      if (isGone || !scene) return;
      const running = await runScene({ ...scene, onLost: showStill });
      if (!running) return showStill();
      if (isGone) return running.stop();
      const forget = onPlazaHour(running.wake);
      stop = () => {
        forget();
        running.stop();
      };
    };
    const cancel = whenIdle(() => void start().catch(showStill));

    return () => {
      isGone = true;
      cancel();
      stop();
    };
  }, [host, isLive, sceneOf]);
}
