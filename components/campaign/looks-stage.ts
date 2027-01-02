import { PEEK_MS, WALL_END, edgeAt, lookShare, peekShift } from "./looks";

type Parts = {
  /** One empty page for each look: the browser does the swipe, its inertia and its stops. */
  track: HTMLElement;
  /** The looks after the first one, which stays under them. */
  layers: HTMLElement[];
  wallEnd: HTMLElement;
  /** Looks replace each other at once, without an edge that travels. */
  isStill: boolean;
  onLook: (index: number) => void;
};

export type LooksStage = {
  /** False when it is already there. */
  goTo: (index: number) => boolean;
  peek: () => void;
  stop: () => void;
};

export function runLooks({ track, layers, wallEnd, isStill, onLook }: Parts): LooksStage {
  let request = 0;
  let current = 0;
  let peekStart: number | null = null;

  const positionNow = () => (track.clientWidth ? track.scrollLeft / track.clientWidth : 0);

  const draw = (now: number) => {
    request = 0;
    const { clientWidth: width, clientHeight: height } = track;
    if (!width) return;
    const scrolled = positionNow();
    const elapsed = peekStart === null ? 0 : now - peekStart;
    if (scrolled !== 0 || elapsed >= PEEK_MS) peekStart = null;
    const position = isStill ? Math.round(scrolled) : scrolled + (peekStart === null ? 0 : peekShift(elapsed));

    const shares = layers.map((_, i) => lookShare(position, i + 1));
    const top = shares.findLastIndex((share) => share === 1);
    const coming = shares.findIndex((share) => share > 0 && share < 1);
    layers.forEach((layer, i) => {
      layer.style.visibility = i === coming || i === top ? "visible" : "hidden";
      if (i === coming) layer.style.clipPath = edgeAt(shares[i], width, height).shape;
      else if (i === top) layer.style.clipPath = "none";
    });
    wallEnd.style.visibility = coming < 0 ? "hidden" : "visible";
    if (coming >= 0) wallEnd.style.transform = `translateX(${edgeAt(shares[coming], width, height).top - height * WALL_END.width}px) skewX(-36deg)`;

    const index = Math.min(layers.length, Math.max(0, Math.round(scrolled)));
    if (index !== current) onLook((current = index));
    if (peekStart !== null) update();
  };
  function update() {
    request ||= requestAnimationFrame(draw);
  }

  track.addEventListener("scroll", update, { passive: true });
  const size = new ResizeObserver(update);
  size.observe(track);

  return {
    goTo: (index) => {
      if (Math.abs(positionNow() - index) < 0.01) return false;
      track.scrollTo({ left: index * track.clientWidth, behavior: isStill ? "auto" : "smooth" });
      return true;
    },
    peek: () => {
      if (isStill || track.scrollLeft !== 0) return;
      peekStart = performance.now();
      update();
    },
    stop: () => {
      cancelAnimationFrame(request);
      size.disconnect();
      track.removeEventListener("scroll", update);
    },
  };
}
