"use client";

import { useEffect } from "react";

// The middle of the header, on a phone and on a computer.
const HEADER_LINE = 36;

/**
 * Tells the header what it lies over: "shop" (an ordinary part of the page), "picture" (one marked data-immersive) or
 * "bare", a picture that already has the logo or a face where the header would put its own.
 */
export default function HeaderStage() {
  useEffect(() => {
    const root = document.documentElement;
    const pictures = [...document.querySelectorAll<HTMLElement>("[data-immersive]")];

    const update = () => {
      const under = pictures.find((picture) => {
        const { top, bottom } = picture.getBoundingClientRect();
        return top <= HEADER_LINE && bottom > HEADER_LINE;
      });
      const stage = !under ? "shop" : under.dataset.beat === "plan" || under.dataset.immersive === "bare" ? "bare" : "picture";
      if (root.dataset.stage !== stage) root.dataset.stage = stage;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete root.dataset.stage;
    };
  }, []);

  return null;
}
