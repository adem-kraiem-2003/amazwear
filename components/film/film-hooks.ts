import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";
import { DESKTOP_MEDIA } from "./film-manifest";
import { sectionProgress } from "./film-math";

function subscribeToViewport(onChange: () => void): () => void {
  const query = window.matchMedia(DESKTOP_MEDIA);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** null on the server and during hydration, so neither tree starts loading frames before it knows it is visible. */
export function useIsDesktop(): boolean | null {
  return useSyncExternalStore(subscribeToViewport, () => window.matchMedia(DESKTOP_MEDIA).matches, () => null);
}

/**
 * 0 when the stage sticks under the header, 1 when the section's end reaches the bottom of the viewport.
 * Scroll is only listened to while the section is near the viewport.
 */
export function useSectionProgress(
  sectionRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!enabled || !section) return;
    let frame = 0;
    let listening = false;

    const measure = () => {
      frame = 0;
      const stage = stageRef.current;
      if (!stage) return;
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const rect = section.getBoundingClientRect();
      progress.set(sectionProgress(stickyTop - rect.top, rect.height - stage.offsetHeight));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        cancelAnimationFrame(frame);
        frame = 0;
      }
      // Settles on 0 or 1 when leaving, picks the right frame when coming back.
      measure();
    };

    const observer = new IntersectionObserver(
      (entries) => listen(entries[entries.length - 1].isIntersecting),
      { rootMargin: "50% 0px" },
    );
    observer.observe(section);
    measure();

    return () => {
      observer.disconnect();
      listen(false);
    };
  }, [enabled, progress, sectionRef, stageRef]);

  return progress;
}
