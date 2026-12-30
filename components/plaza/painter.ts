import type { Frame } from "./renderer";

export type PainterOrder = { canvas: OffscreenCanvas; file: string } | Frame;
export type PainterNews = "ready" | "refused" | "shown" | "lost";

export type Painter = {
  canvas: HTMLCanvasElement;
  paint: (frame: Frame) => void;
  /** True when the graphics card is late: one more picture would only wait. */
  isBusy: () => boolean;
  /** Called every time a picture has reached the screen, then once if the graphics card is lost. */
  listen: (onNews: (news: "shown" | "lost") => void) => () => void;
  dispose: () => void;
};

const MOST_WAITING = 2;

/**
 * The plaza is drawn away from the page, in a worker: opening the graphics card alone can take a tenth of a second,
 * and the page would not answer a finger meanwhile. null when the browser can't do it.
 */
export function openPainter(file: string): Promise<Painter | null> {
  const canvas = document.createElement("canvas");
  if (!("transferControlToOffscreen" in canvas)) return Promise.resolve(null);

  const worker = new Worker(new URL("./plaza-worker.ts", import.meta.url), { type: "module" });
  const listeners = new Set<(news: "shown" | "lost") => void>();
  let waiting = 0;

  const painter: Painter = {
    canvas,
    paint(frame) {
      waiting += 1;
      worker.postMessage(frame satisfies PainterOrder);
    },
    isBusy: () => waiting >= MOST_WAITING,
    listen(onNews) {
      listeners.add(onNews);
      return () => listeners.delete(onNews);
    },
    dispose: () => worker.terminate(),
  };

  return new Promise((resolve) => {
    const refuse = () => {
      worker.terminate();
      resolve(null);
    };
    worker.onerror = refuse;
    worker.onmessage = ({ data: news }: MessageEvent<PainterNews>) => {
      if (news === "ready") return resolve(painter);
      if (news === "refused") return refuse();
      if (news === "shown") waiting -= 1;
      for (const listener of [...listeners]) listener(news);
    };
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: offscreen, file: new URL(file, window.location.href).href } satisfies PainterOrder, [offscreen]);
  });
}
