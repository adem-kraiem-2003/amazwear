export const HOME_READY_EVENT = "ryvo:home-ready";

const MIN_EXIT_MS = 1600;
const MAX_EXIT_MS = 2000;
const LATE_START_TOLERANCE_MS = 100;
const SKIP_GUARD_MS = 300;
const EXIT_MS = 800;
const SKIP_EXIT_MS = 360;
const UNMOUNT_MARGIN_MS = 500;
// "click" rather than "pointerdown": the tap's own synthesized click must land on the overlay, not on the page below.
// "touchmove": a swipe skips the intro instead of silently scrolling the film underneath (see touch-action in intro.css).
const SKIP_EVENTS = ["click", "keydown", "wheel", "touchmove"] as const;

export function finishIntro(): void {
  const html = document.documentElement;
  html.dataset.intro = "done";
  delete html.dataset.introPhase;
}

export function runIntro(root: HTMLElement): () => void {
  const html = document.documentElement;
  const startedAt = performance.now();
  const timers: number[] = [];
  let exiting = false;

  const elapsed = (): number => {
    const current = root.getAnimations?.()[0]?.currentTime;
    return typeof current === "number" ? current : performance.now() - startedAt;
  };

  const startExit = (phase: "exit" | "skip"): void => {
    if (exiting) return;
    exiting = true;
    html.dataset.introPhase = phase;
    const duration = phase === "skip" ? SKIP_EXIT_MS : EXIT_MS;
    timers.push(window.setTimeout(finishIntro, duration + UNMOUNT_MARGIN_MS));
  };

  const isReady = (): boolean => html.dataset.homeReady === "1";

  // A late start must not play the full exit: the CSS failsafe hides the overlay at 3.2s.
  const exitPhase = (): "exit" | "skip" =>
    elapsed() > MAX_EXIT_MS + LATE_START_TOLERANCE_MS ? "skip" : "exit";

  const onReady = (): void => {
    if (elapsed() >= MIN_EXIT_MS) startExit(exitPhase());
  };

  const onSkip = (): void => {
    if (elapsed() >= SKIP_GUARD_MS) startExit("skip");
  };

  const now = elapsed();
  timers.push(
    window.setTimeout(() => {
      if (isReady()) startExit(exitPhase());
    }, Math.max(0, MIN_EXIT_MS - now)),
    window.setTimeout(() => startExit(exitPhase()), Math.max(0, MAX_EXIT_MS - now)),
  );

  window.addEventListener(HOME_READY_EVENT, onReady);
  for (const type of SKIP_EVENTS) {
    window.addEventListener(type, onSkip, { passive: true });
  }
  if (isReady()) onReady();

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    window.removeEventListener(HOME_READY_EVENT, onReady);
    for (const type of SKIP_EVENTS) {
      window.removeEventListener(type, onSkip);
    }
  };
}
