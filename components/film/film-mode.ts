import { useSyncExternalStore } from "react";

export type FilmMode = "scrub" | "static";

function subscribeToMode(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-film"] });
  return () => observer.disconnect();
}

function readMode(): FilmMode | null {
  const mode = document.documentElement.dataset.film;
  return mode === "scrub" || mode === "static" ? mode : null;
}

export function useFilmMode(): FilmMode | null {
  return useSyncExternalStore(subscribeToMode, readMode, () => null);
}

export function setFilmMode(mode: FilmMode): void {
  document.documentElement.dataset.film = mode;
}
