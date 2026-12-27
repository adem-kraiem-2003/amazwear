// Card entrances are drawn by the stylesheet (.reveal in globals.css), so server-rendered cards show without waiting for
// JavaScript. This file only follows the scroll position and remembers which entrances have been seen.
import type { CSSProperties } from "react";

// "wait": never in view yet. "away": seen, then scrolled out.
export type RevealState = "wait" | "away" | undefined;

const VIEW_MARGIN = "-60px";

export function nextRevealState(current: RevealState, isInView: boolean): RevealState {
  if (isInView) return undefined;
  return current === "wait" ? "wait" : "away";
}

function setRevealState(element: HTMLElement, state: RevealState) {
  if (element.dataset.reveal === state) return;
  if (state) element.dataset.reveal = state;
  else delete element.dataset.reveal;
  // Lets the stylesheet play the entrance or the exit again.
  delete element.dataset.shown;
}

export function watchReveal(element: HTMLElement, once: boolean) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      setRevealState(element, nextRevealState(element.dataset.reveal as RevealState, entry.isIntersecting));
      if (once && entry.isIntersecting) observer.disconnect();
    },
    { rootMargin: VIEW_MARGIN },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

// Moving a card in the page (new sort order) restarts its CSS animation: a card already seen stops being animated.
export function keepShown(element: HTMLElement) {
  const markShown = () => {
    if (element.dataset.reveal !== "wait") element.dataset.shown = "";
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
