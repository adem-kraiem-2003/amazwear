import type { PlazaFormat } from "../plaza/shots";
import { stopAt, transformOf, travel, viewOf, wordsAt, type Place, type Point, type Size, type View } from "./camera";
import { cutShape, windowEdge, windowShape } from "./cut";

// Where a detail is shown, in shares of the picture: its middle, and the most it can take.
const ROOM: Record<PlazaFormat, Point & Size> = {
  mobile: { x: 0.5, y: 0.52, width: 0.88, height: 0.76 },
  desktop: { x: 0.335, y: 0.53, width: 0.5, height: 0.76 },
};
// A mouse wheel moves the page by steps: the camera catches up over a few frames instead of jumping with it.
const CATCH_UP_MS = 70;
const LONGEST_FRAME_MS = 100;
const ARRIVED = 0.0004;
const LAST_ZOOM = 0.14;
// The window is in place before the garment is large enough to go under the words: they are always on the plain ground.
const WINDOW_CLOSED_AT = 0.3;

const between = (from: number, to: number, share: number) => from + (to - from) * share;

export const stopsOf = (word: HTMLElement) => word.dataset.at!.split(" ").map(Number);

type Parts = { box: HTMLElement; stage: HTMLElement; picture: HTMLElement; garment: HTMLElement; last: HTMLElement | null; words: HTMLElement[] };

function partsOf(box: HTMLElement): Parts {
  const find = (part: string) => box.querySelector<HTMLElement>(`.campaign-details-${part}`);
  return {
    box,
    stage: find("stage")!,
    picture: find("view")!,
    garment: find("garment")!,
    last: find("last"),
    words: [...box.querySelectorAll<HTMLElement>("[data-at]")],
  };
}

type Path = { screen: Size; views: View[]; targets: Point[] };

/** The views the camera goes through and where each one lands. The first is the garment where the page has laid it. */
function pathOf({ picture, garment }: Parts, format: PlazaFormat, places: Place[]): Path {
  const { offsetLeft, offsetTop, offsetWidth: width, offsetHeight: height } = garment;
  const { x, y, ...room } = ROOM[format];
  const screen = { width: picture.offsetWidth, height: picture.offsetHeight };
  const space = { width: room.width * screen.width, height: room.height * screen.height };
  const centre = { x: width / 2, y: height / 2 };
  const middle = { x: x * screen.width - offsetLeft, y: y * screen.height - offsetTop };
  return {
    screen,
    views: [{ ...centre, width: screen.width, turn: 0 }, ...places.map((place) => viewOf(place, { width, height }, space, screen.width))],
    targets: [centre, ...places.map(() => middle)],
  };
}

function show({ picture, garment, last, words }: Parts, { screen, views, targets }: Path, format: PlazaFormat, stop: number): void {
  const from = Math.min(Math.floor(stop), views.length - 2);
  const share = Math.min(stop - from, 1);
  const [start, end] = [targets[from], targets[from + 1]];
  const target = { x: between(start.x, end.x, share), y: between(start.y, end.y, share) };
  garment.style.transform = transformOf(travel(views[from], views[from + 1], share), target, screen.width);

  const edge = windowEdge(screen.width, screen.height, Math.min(stop / WINDOW_CLOSED_AT, 1));
  if (format === "desktop") picture.style.clipPath = windowShape(edge, screen.height);
  if (last) {
    const cut = Math.max(stop - (views.length - 1), 0);
    last.style.visibility = cut > 0 ? "visible" : "hidden";
    last.style.clipPath = cutShape(cut, format === "desktop" ? edge.bottom : screen.width, screen.height);
    (last.firstElementChild as HTMLElement).style.transform = `scale(${1 + LAST_ZOOM * (1 - cut)})`;
  }
  const current = wordsAt(stop);
  words.forEach((word) => word.toggleAttribute("data-current", stopsOf(word).includes(current)));
}

/** The scroll of the section moves the camera, until the returned function is called. */
export function followScroll(box: HTMLElement, format: PlazaFormat, stops: Place[]): () => void {
  const parts = partsOf(box);
  const journeys = stops.length + (parts.last ? 1 : 0);
  let path = pathOf(parts, format, stops);
  let shown: number | null = null;
  let drawnAt = 0;
  let request = 0;

  const draw = (now: number) => {
    request = 0;
    const scrollRoom = box.offsetHeight - parts.stage.offsetHeight;
    // A page that is being left has no size any more: the share of its scroll would not be a number.
    if (scrollRoom <= 0) return;
    const wanted = stopAt(-box.getBoundingClientRect().top / scrollRoom, journeys);
    // The time of a frame can be a little before the moment it was asked for.
    const elapsed = Math.min(Math.max(now - drawnAt, 0), LONGEST_FRAME_MS);
    const share = 1 - Math.exp(-elapsed / CATCH_UP_MS);
    const next = shown === null ? wanted : between(shown, wanted, share);
    const isThere = Math.abs(wanted - next) < ARRIVED;
    shown = isThere ? wanted : next;
    drawnAt = now;
    show(parts, path, format, shown);
    if (!isThere) request = requestAnimationFrame(draw);
  };
  const update = () => {
    if (request) return;
    drawnAt = performance.now();
    request = requestAnimationFrame(draw);
  };
  const resize = () => {
    path = pathOf(parts, format, stops);
    shown = null;
    update();
  };
  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) window.addEventListener("scroll", update, { passive: true });
    else window.removeEventListener("scroll", update);
    update();
  });

  watcher.observe(box);
  window.addEventListener("resize", resize);
  return () => {
    watcher.disconnect();
    cancelAnimationFrame(request);
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", resize);
    for (const element of [parts.picture, parts.garment, parts.last, parts.last?.firstElementChild as HTMLElement | undefined]) {
      element?.style.removeProperty("transform");
      element?.style.removeProperty("clip-path");
      element?.style.removeProperty("visibility");
    }
  };
}
