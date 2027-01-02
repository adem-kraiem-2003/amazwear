import { readGlb } from "./glb";
import type { PainterOrder, PainterNews } from "./painter";
import { createPlazaRenderer, type PlazaRenderer } from "./renderer";

const tell = (news: PainterNews) => self.postMessage(news);

let renderer: PlazaRenderer | null = null;

async function open(canvas: OffscreenCanvas, file: string): Promise<void> {
  canvas.addEventListener("webglcontextlost", () => tell("lost"));
  const response = await fetch(file);
  if (response.ok) renderer = createPlazaRenderer(canvas, readGlb(await response.arrayBuffer()));
  tell(renderer ? "ready" : "refused");
}

self.onmessage = ({ data }: MessageEvent<PainterOrder>) => {
  if ("canvas" in data) {
    open(data.canvas, data.file).catch(() => tell("refused"));
    return;
  }
  if ("hang" in data) {
    renderer?.hang(data.hang);
    tell("hung");
    return;
  }
  renderer?.draw(data);
  // The next frame only comes once the graphics card has taken this one.
  requestAnimationFrame(() => tell("shown"));
};
