// Card entrances are drawn by the stylesheet (.reveal in globals.css), so server-rendered cards show without waiting for
// JavaScript. This file only says when a card comes into view and remembers which entrances have been seen.
import type { CSSProperties } from "react";

const VIEW_MARGIN = "-60px";

/** Shows a card waiting with data-reveal="wait" the first time it comes into view. */
export function revealInView(element: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      delete element.dataset.reveal;
      observer.disconnect();
    },
    { rootMargin: VIEW_MARGIN },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

// Moving a card in the page (new sort order) restarts its CSS animation: a card already seen stops being animated.
export function keepShown(element: HTMLElement) {
  const markShown = () => {
    if (!element.dataset.reveal) element.dataset.shown = "";
  };
  const onAnimationEnd = (event: Event) => {
    if (event.target === element) markShown();
  };
  element.addEventListener("animationend", onAnimationEnd);
  if (element.getAnimations().length === 0) markShown();
  return () => element.removeEventListener("animationend", onAnimationEnd);
}

export function revealStyle(delay: number, { shift, duration }: { shift?: number; duration?: number } = {}) {
  return {
    "--reveal-delay": `${delay}s`,
    ...(shift !== undefined && { "--reveal-shift": `${shift}px` }),
    ...(duration !== undefined && { "--reveal-duration": `${duration}s` }),
  } as CSSProperties;
}
