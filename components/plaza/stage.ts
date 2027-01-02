import { sunDirection } from "../../lib/sun";
import { planView, viewAt, type Shot } from "./camera";
import { paced, startingDetail, type Detail } from "./detail";
import { coverCrop, doorCorners } from "./door";
import { captureDoorPicture, type Capture, type DoorPicture } from "./door-picture";
import { AT_THE_DOOR, type StageSize } from "./shots";
import { METRES_PER_UNIT } from "./plan";
import { RYVO_VIEWBOX } from "../intro/ryvo-logo-data";
import { openPainter, type Painter } from "./painter";
import type { Door } from "./renderer";

const PLAZA_FILE = "/media/plaza/plaza.glb?v=1";
const PLAN_WIDTH = RYVO_VIEWBOX.width * METRES_PER_UNIT;
const MAX_DENSITY = 2;
// Once the camera has been still this long, the picture is drawn again with all its points.
const REST_MS = 250;
// How fast the picture catches up with the scroll and with the hour, per second.
const CAMERA_PACE = 13;
const SUN_PACE = 4.5;
const SKY_CHANGE_MS = 620;
// The 3D picture first shows what the page had drawn, while it fades in over it. Then the light moves.
const HANDOVER_MS = 300;
const SETTLED = 0.0004;
const HALF_TURN = 6;
// The picture changes place before its next stage comes on screen.
const EARLY = "20% 0px";

/** The door of the descent: the 3D draws on the wall the picture the page will show full screen. */
export type SceneDoor = {
  /** What the page has in the door now, or null while the wall can't take it. */
  picture: () => DoorPicture | null;
  /** How far the wall has opened it, from 0 to 1. */
  open: (progress: number) => number;
  /** Calls back when the picture may have changed without a scroll. Returns the way to stop. */
  watch: (onChange: () => void) => () => void;
};

type Hung = { key: string } & Omit<Capture, "bitmap">;

export type PlazaScene = {
  host: HTMLElement;
  /** The logo drawn in the page, which the plan takes over at the same place. */
  plan: Element;
  shots: (plan: Shot, size: StageSize) => readonly Shot[];
  planAt: number;
  progress: () => number;
  /** The hour the light goes to, for the part of the scene on screen. */
  hour: (progress: number) => number;
  isNegative: () => boolean;
  firstHour: number;
  onProgress?: (progress: number) => void;
  door?: SceneDoor;
  onLost: () => void;
};

export type RunningScene = { wake: () => void; stop: () => void };

let shared: Promise<Painter | null> | null = null;
let scenes = 0;
// What the graphics card keeps up with, learned by one scene and used by the next.
let detail: Detail | null = null;

// One picture for the whole page: a second graphics context would double the memory for a scene never seen twice at once.
function sharedPainter(): Promise<Painter | null> {
  shared ??= openPainter(PLAZA_FILE);
  return shared;
}

// Away from the home page, the graphics memory goes back to the phone.
function leavePlaza(): void {
  scenes -= 1;
  if (scenes > 0) return;
  void shared?.then((painter) => painter?.dispose());
  shared = null;
}

export async function runScene(scene: PlazaScene): Promise<RunningScene | null> {
  scenes += 1;
  const painter = await sharedPainter();
  if (!painter) {
    leavePlaza();
    return null;
  }
  const { canvas } = painter;

  let progress = scene.progress();
  let hour = scene.firstHour;
  let isNegative = scene.isNegative();
  let sky = { from: isNegative, to: isNegative, since: -Infinity };
  let shots: readonly Shot[] = [];
  let box: StageSize = { width: 0, height: 0 };
  let frame = 0;
  let before = 0;
  let isOnScreen = false;
  let sharpening: ReturnType<typeof setTimeout> | undefined;
  let lightMovesAt = Infinity;
  let isStopped = false;
  // The picture of the door: the last one asked of the graphics card, those on their way, and the one it has.
  let asked = "";
  let onTheWay: readonly Hung[] = [];
  let hung: Hung | null = null;

  const measure = () => {
    const stage = scene.host.getBoundingClientRect();
    const plan = scene.plan.getBoundingClientRect();
    if (!stage.width || !plan.width) return;
    box = { width: stage.width, height: stage.height };
    const shift = [
      ((plan.left + plan.width / 2 - stage.left) / stage.width) * 2 - 1,
      1 - ((plan.top + plan.height / 2 - stage.top) / stage.height) * 2,
    ] as const;
    shots = scene.shots({ ...planView((stage.width / plan.width) * PLAN_WIDTH, shift), at: scene.planAt }, stage);
  };

  const hang = (picture: DoorPicture) => {
    asked = picture.key;
    // A picture that can't be read is left to the page, which shows it once the camera stands in front: nothing to report.
    captureDoorPicture(picture).then(
      ({ bitmap, ...framing }) => {
        if (isStopped) return bitmap.close();
        onTheWay = [...onTheWay, { key: picture.key, ...framing }];
        painter.hang(bitmap);
      },
      () => {},
    );
  };

  // From AT_THE_DOOR on, the page's own copy is over it: the wall keeps the picture it has.
  const wallDoor = (door: SceneDoor): Door | undefined => {
    const picture = progress < AT_THE_DOOR ? door.picture() : null;
    if (picture && picture.key !== asked) hang(picture);
    if (!hung) return undefined;
    return { open: door.open(progress), shape: box.width / box.height, crop: coverCrop(hung.size, box, hung.position), corners: doorCorners(box).flat() };
  };

  const draw = (now: number) => {
    if (painter.isBusy()) {
      frame = requestAnimationFrame(draw);
      return;
    }
    frame = 0;
    const elapsed = before ? now - before : 0;
    const seconds = Math.min(elapsed, 50) / 1000;
    before = now;
    const finest = Math.min(window.devicePixelRatio || 1, MAX_DENSITY);
    const learned = detail ?? startingDetail(box, finest);
    detail = elapsed ? paced(learned, elapsed, finest) : learned;
    const was = { progress, hour };

    const target = scene.progress();
    progress += (target - progress) * (1 - Math.exp(-CAMERA_PACE * seconds));
    if (Math.abs(target - progress) < SETTLED) progress = target;
    const light = scene.hour(progress);
    if (now >= lightMovesAt) hour += (light - hour) * (1 - Math.exp(-SUN_PACE * seconds));
    if (Math.abs(light - hour) < SETTLED) hour = light;

    if (scene.isNegative() !== isNegative) {
      isNegative = !isNegative;
      sky = { from: !isNegative, to: isNegative, since: now };
      // Sunset and sunrise are the same place on the dial, twelve hours apart: the light goes on, it doesn't run back.
      if (Math.abs(light - hour) > HALF_TURN) hour += light > hour ? 2 * HALF_TURN : -2 * HALF_TURN;
    }
    const turned = Math.min(1, (now - sky.since) / SKY_CHANGE_MS);

    const view = viewAt(shots, progress);
    const wall = scene.door && wallDoor(scene.door);
    const isMoving = progress !== was.progress || hour !== was.hour || turned < 1;
    const density = isMoving ? Math.min(detail.density, finest) : finest;
    painter.paint({
      width: Math.round(box.width * density),
      height: Math.round(box.height * density),
      view,
      sun: sunDirection(hour),
      negative: { edge: 1 - (1 - turned) ** 3, before: sky.from ? 1 : 0, after: sky.to ? 1 : 0 },
      door: wall,
    });
    scene.onProgress?.(progress);
    clearTimeout(sharpening);
    if (isOnScreen && (progress !== target || hour !== light || turned < 1)) {
      frame = requestAnimationFrame(draw);
      return;
    }
    before = 0;
    // Behind the page's own copy of the door nothing is seen.
    const isHidden = Boolean(scene.door) && progress >= AT_THE_DOOR;
    if (density < finest && !isHidden) sharpening = setTimeout(wake, REST_MS);
  };

  const wake = () => {
    if (isOnScreen && !frame) frame = requestAnimationFrame(draw);
  };
  const enter = () => {
    isOnScreen = true;
    if (canvas.parentElement !== scene.host) scene.host.append(canvas);
    measure();
    progress = scene.progress();
    draw(performance.now());
  };
  const leave = () => {
    isOnScreen = false;
    cancelAnimationFrame(frame);
    clearTimeout(sharpening);
    frame = 0;
    before = 0;
    scene.onProgress?.(scene.progress());
  };

  const watcher = new IntersectionObserver((entries) => (entries[entries.length - 1].isIntersecting ? enter() : leave()), { rootMargin: EARLY });
  const sizes = new ResizeObserver(() => {
    if (!isOnScreen) return;
    measure();
    wake();
  });
  const forget = painter.listen((news) => {
    if (news === "hung") {
      [hung = hung, ...onTheWay] = onTheWay;
      wake();
      return;
    }
    if (news === "shown") {
      if (isOnScreen) scene.host.dataset.drawn = "";
      if (lightMovesAt === Infinity) lightMovesAt = performance.now() + HANDOVER_MS;
      return;
    }
    stop();
    scene.onLost();
  });
  const stop = () => {
    if (isStopped) return;
    isStopped = true;
    leave();
    watcher.disconnect();
    sizes.disconnect();
    unwatch?.();
    window.removeEventListener("scroll", wake);
    forget();
    if (canvas.parentElement === scene.host) canvas.remove();
    delete scene.host.dataset.drawn;
    leavePlaza();
  };

  watcher.observe(scene.host);
  sizes.observe(scene.host);
  const unwatch = scene.door?.watch(wake);
  window.addEventListener("scroll", wake, { passive: true });
  return { wake, stop };
}
