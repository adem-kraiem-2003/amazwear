import { useEffect, type RefObject } from "react";

const STARTS_AFTER_PX = 6;
const TURNS_AFTER = 0.18;
const FLICK_PX_PER_MS = 0.35;
// Safari has no scrollend: the snap comes back once the glide is surely over.
const GLIDE_MS = 900;

/** Lets a mouse pull a row of full-width pages, like a finger does. Touch and trackpads keep their own scroll. */
export function useMouseDrag(row: RefObject<HTMLElement | null>, isOn: boolean): void {
  useEffect(() => {
    const element = row.current;
    if (!isOn || !element) return;
    let from: { x: number; left: number } | null = null;
    let last = { x: 0, time: 0, speed: 0 };
    let isDragging = false;
    let timer = 0;

    const snapAgain = () => {
      window.clearTimeout(timer);
      element.style.removeProperty("scroll-snap-type");
    };
    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      window.clearTimeout(timer);
      from = { x: event.clientX, left: element.scrollLeft };
      last = { x: event.clientX, time: event.timeStamp, speed: 0 };
    };
    const move = (event: PointerEvent) => {
      if (!from) return;
      if (!isDragging) {
        if (Math.abs(event.clientX - from.x) < STARTS_AFTER_PX) return;
        isDragging = true;
        element.setPointerCapture(event.pointerId);
        element.style.scrollSnapType = "none";
        element.toggleAttribute("data-dragging", true);
      }
      const elapsed = event.timeStamp - last.time;
      if (elapsed > 0) last = { x: event.clientX, time: event.timeStamp, speed: (last.x - event.clientX) / elapsed };
      element.scrollLeft = from.left + from.x - event.clientX;
    };
    const release = (event: PointerEvent) => {
      if (from && isDragging) {
        const page = element.clientWidth;
        const start = Math.round(from.left / page);
        const pulled = element.scrollLeft / page - start;
        const isFlick = event.timeStamp - last.time < 100 && Math.abs(last.speed) > FLICK_PX_PER_MS;
        const turn = isFlick ? Math.sign(last.speed) : Math.abs(pulled) > TURNS_AFTER ? Math.sign(pulled) * Math.ceil(Math.abs(pulled) - TURNS_AFTER) : 0;
        const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        element.scrollTo({ left: (start + turn) * page, behavior: isStill ? "auto" : "smooth" });
        element.addEventListener("scrollend", snapAgain, { once: true });
        timer = window.setTimeout(snapAgain, GLIDE_MS);
      }
      from = null;
      isDragging = false;
      element.removeAttribute("data-dragging");
    };

    element.addEventListener("pointerdown", press);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    return () => {
      snapAgain();
      element.removeEventListener("scrollend", snapAgain);
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", release);
      element.removeEventListener("pointercancel", release);
    };
  }, [row, isOn]);
}
