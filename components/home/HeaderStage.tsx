"use client";

import { useEffect } from "react";

// The middle of the header, on a phone and on a computer.
const HEADER_LINE = 36;

/** The logo is already there, or a face is, or the picture that holds it is on its way (the door of the plaza). */
function isBare({ immersive, beat, door }: DOMStringMap): boolean {
  return immersive === "bare" || beat === "plan" || (beat === "dive" && door !== undefined);
}

/**
 * Tells the header what it lies over: "shop" (an ordinary part of the page), "picture" (one marked data-immersive) or
 * "bare", a picture where the header would be one logo too many. A picture can hold another one, which counts first.
 * Over data-immersive="hidden" the header leaves, keeping the look it had until it is back over something else.
 */
export default function HeaderStage() {
  useEffect(() => {
    const root = document.documentElement;
    const pictures = [...document.querySelectorAll<HTMLElement>("[data-immersive]")].reverse();

    const update = () => {
      const under = pictures.find((picture) => {
        const { top, bottom } = picture.getBoundingClientRect();
        return top <= HEADER_LINE && bottom > HEADER_LINE;
      });
      const isAway = under?.dataset.immersive === "hidden";
      root.toggleAttribute("data-header-away", isAway);
      if (isAway) return;
      const stage = !under ? "shop" : isBare(under.dataset) ? "bare" : "picture";
      if (root.dataset.stage !== stage) root.dataset.stage = stage;
    };

    // The scene goes on for a moment after the scroll stops.
    const beats = new MutationObserver(update);
    pictures.forEach((picture) => beats.observe(picture, { attributeFilter: ["data-beat"] }));

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      beats.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete root.dataset.stage;
      root.removeAttribute("data-header-away");
    };
  }, []);

  return null;
}
