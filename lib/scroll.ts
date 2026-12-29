import { prefersReducedMotion } from "./motion";

// Never set for the whole page in CSS: the browser's Back button would glide down to the place it goes back to.
const glide = (): ScrollBehavior => (prefersReducedMotion() ? "instant" : "smooth");

/** Brings the product photo back into view. */
export function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: glide() });
}

/** Leads the eye to something on the page. */
export function glideTo(target: Element | null | undefined, block: ScrollLogicalPosition): void {
  target?.scrollIntoView({ block, behavior: glide() });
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
