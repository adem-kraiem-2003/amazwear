"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { approach, canvasRatio, coverRect, filmPosition } from "./film-math";
import { FILM, FILM_TIMELINE, frameUrls, type FilmFormat } from "./film-manifest";
import { FrameStore } from "./frame-store";

type Props = {
  format: FilmFormat;
  progress: MotionValue<number>;
  onFatal: () => void;
};

// Once the scroll stops, the last blend resolves into one sharp frame. Motion itself is smoothed upstream, only once.
const SETTLE_MS = 60;
// Below this share of the next frame, blending it in is invisible and costs a second draw.
const MIN_BLEND = 0.04;
// The rest of the film downloads on the first scroll, or behind the logo intro, so it is there when the visitor starts.
const FULL_LOAD_DELAY_MS = 600;

export default function FilmCanvas({ format, progress, onFatal }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) {
      onFatal();
      return;
    }

    const urls = frameUrls(format);
    const lastFrame = urls.length - 1;
    const positionAt = (value: number) => filmPosition(value, FILM_TIMELINE, urls.length);
    let target = Math.round(positionAt(progress.get()));
    let current = target;
    let moving = false;
    let request = 0;
    let previousTime = 0;
    let drawnKey = "";
    let visible = true;

    const draw = () => {
      const base = Math.floor(current);
      const blend = current - base;
      const first = store.bitmap(base) ? base : store.nearestDecoded(base);
      // Nothing decoded near here yet: keep whatever is on screen (the poster or the previous frame).
      if (first < 0) return;
      const second = first === base && base < lastFrame && blend > MIN_BLEND && store.bitmap(base + 1) ? base + 1 : -1;
      const key = `${first}|${second}|${second >= 0 ? blend.toFixed(2) : ""}|${canvas.width}x${canvas.height}`;
      if (key === drawnKey) return;

      const image = store.bitmap(first);
      if (!image) return;
      drawnKey = key;
      const rect = coverRect(image.width, image.height, canvas.width, canvas.height);
      context.globalAlpha = 1;
      context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
      const next = second >= 0 ? store.bitmap(second) : undefined;
      if (next) {
        context.globalAlpha = blend;
        context.drawImage(next, rect.x, rect.y, rect.width, rect.height);
        context.globalAlpha = 1;
      }
    };

    const tick = (time: number) => {
      request = 0;
      const elapsed = previousTime ? time - previousTime : 16;
      previousTime = time;
      if (moving) {
        current = target;
        // At rest a blend of two frames would show a double image.
        target = Math.round(target);
        moving = false;
      } else {
        current = approach(current, target, elapsed, SETTLE_MS);
      }
      draw();
      if (current !== target) schedule();
      else previousTime = 0;
    };

    const schedule = () => {
      if (!request && visible) request = requestAnimationFrame(tick);
    };

    const redraw = () => {
      drawnKey = "";
      draw();
    };

    const store = new FrameStore(urls, schedule, onFatal);

    // Drawn right away: assigning the size clears the canvas, waiting for the next frame would flash the poster.
    const resize = () => {
      const ratio = canvasRatio(window.devicePixelRatio || 1, FILM[format], {
        width: canvas.clientWidth,
        height: canvas.clientHeight,
      });
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (width === canvas.width && height === canvas.height) return;
      canvas.width = width;
      canvas.height = height;
      redraw();
    };

    // Moving the window to a screen with another pixel density changes no CSS size, only the ratio.
    let ratioQuery: MediaQueryList | undefined;
    const watchRatio = () => {
      ratioQuery?.removeEventListener("change", onRatioChange);
      ratioQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      ratioQuery.addEventListener("change", onRatioChange);
    };
    const onRatioChange = () => {
      resize();
      watchRatio();
    };

    const onContextLost = (event: Event) => event.preventDefault();
    const onContextRestored = () => redraw();

    const unsubscribe = progress.on("change", (value) => {
      if (value > 0) store.loadAll();
      target = positionAt(value);
      moving = true;
      store.setCenter(target);
      schedule();
    });
    const fullLoadTimer = window.setTimeout(() => store.loadAll(), FULL_LOAD_DELAY_MS);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      store.setActive(visible);
      if (visible) {
        drawnKey = "";
        schedule();
      }
    });
    visibilityObserver.observe(canvas);
    canvas.addEventListener("contextlost", onContextLost);
    canvas.addEventListener("contextrestored", onContextRestored);
    watchRatio();

    store.setCenter(target);
    store.start();
    resize();

    return () => {
      cancelAnimationFrame(request);
      window.clearTimeout(fullLoadTimer);
      unsubscribe();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      ratioQuery?.removeEventListener("change", onRatioChange);
      canvas.removeEventListener("contextlost", onContextLost);
      canvas.removeEventListener("contextrestored", onContextRestored);
      store.dispose();
      // WebKit counts the backing store of detached canvases until garbage collection; release it now.
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [format, progress, onFatal]);

  return <canvas ref={canvasRef} aria-hidden="true" className="film-canvas" />;
}
