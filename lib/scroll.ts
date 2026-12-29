/** Brings the product photo back into view, without the glide for those who turned motion off. */
export function scrollToTop(): void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
}

let locks = 0;

/** Holds the page still behind a dialog. Returns what releases it. */
export function lockPage(): () => void {
  const root = document.documentElement;
  locks += 1;
  root.dataset.locked = "";
  return () => {
    locks -= 1;
    if (locks === 0) delete root.dataset.locked;
  };
}

/** Shows a list from its first item, at once, and moves the keyboard there. */
export function showFromStart(list: HTMLElement | null) {
  list?.scrollIntoView({ block: "start", behavior: "instant" });
  list?.focus({ preventScroll: true });
}
