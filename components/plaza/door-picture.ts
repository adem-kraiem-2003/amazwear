import type { StageSize } from "./door";

export type DoorPicture = {
  /** Changes when the picture does. */
  key: string;
  source: HTMLImageElement | HTMLVideoElement;
  /** Stands for a video that the browser can't capture. */
  spare?: HTMLImageElement;
};

// HTMLMediaElement.HAVE_CURRENT_DATA: the video has a frame to show.
const HAS_A_FRAME = 2;
// A video that was never on screen has no frame to give until it is sought, if only to here.
const FIRST_FRAME = 0.001;

const woken = new WeakSet<HTMLVideoElement>();

/** The picture the page has in the door, or null while it is still coming or moves by itself. */
export function doorPicture(door: Element): DoorPicture | null {
  const shown = door.querySelector<HTMLElement>("[data-shown]")?.dataset.shown ?? "0";
  const layer = shown === "0" ? door : door.querySelector(`[data-look="${shown}"]`);
  const video = layer?.querySelector("video");
  const image = layer?.querySelector("img");
  const still = image?.complete && image.naturalWidth ? image : undefined;
  // Seeking downloads more of the clip, and the wall can't be seen before the page is scrolled.
  if (!video || video.readyState < HAS_A_FRAME || window.scrollY === 0) return still ? { key: still.currentSrc, source: still } : null;
  if (video.currentTime === 0 && !woken.has(video)) {
    woken.add(video);
    video.currentTime = FIRST_FRAME;
  }
  if (!video.paused || video.seeking) return null;
  return { key: `${video.currentSrc}@${video.currentTime.toFixed(2)}`, source: video, spare: still };
}

/** What `object-fit: cover` works from: the size of the picture, and where its `object-position` puts it. */
function framingOf(source: DoorPicture["source"]): { size: StageSize; position: readonly [number, number] } {
  const size =
    source instanceof HTMLVideoElement
      ? { width: source.videoWidth, height: source.videoHeight }
      : { width: source.naturalWidth, height: source.naturalHeight };
  const [x, y] = getComputedStyle(source).objectPosition.split(" ").map((part) => Number.parseFloat(part) / 100);
  return { size, position: [x, y] };
}

export type Capture = { bitmap: ImageBitmap } & ReturnType<typeof framingOf>;

export async function captureDoorPicture({ source, spare }: DoorPicture): Promise<Capture> {
  try {
    return { bitmap: await createImageBitmap(source), ...framingOf(source) };
  } catch (error) {
    if (!spare) throw error;
    return { bitmap: await createImageBitmap(spare), ...framingOf(spare) };
  }
}

// What changes the picture without the page being scrolled. These events don't bubble: they are caught on the way down.
const CHANGES = ["load", "loadeddata", "seeked", "pause"];

/** Calls `onChange` when the door may show another picture. Returns the way to stop. */
export function watchDoorPicture(door: Element, onChange: () => void): () => void {
  CHANGES.forEach((name) => door.addEventListener(name, onChange, true));
  return () => CHANGES.forEach((name) => door.removeEventListener(name, onChange, true));
}
