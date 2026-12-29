"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { buildFor, type Build, type MannequinModel } from "@/lib/mannequin";
import { prefersReducedMotion } from "@/lib/motion";
import { loadMannequin } from "./loadMannequin";
import { createMannequinRenderer, type MannequinRenderer } from "./mannequinRenderer";

type Props = {
  height: number | null;
  weight: number | null;
  onUnavailable: () => void;
};

type Scene = {
  model: MannequinModel;
  renderer: MannequinRenderer;
  shown: Build;
  turn: number;
  wantedTurn: number;
  frame: number;
  lastTime: number;
};

const RESTING_TURN = -0.45;
const ENTRANCE_TURN = -2.6;
const TURN_PER_PIXEL = 0.012;
const SETTLE_MS = 170;
const STILL = 0.0008;

function approach(shown: Build, wanted: Build, share: number): Build {
  const step = (from: number, to: number) => from + (to - from) * share;
  return {
    thin: step(shown.thin, wanted.thin),
    heavy: step(shown.heavy, wanted.heavy),
    tall: step(shown.tall, wanted.tall),
    heightCm: step(shown.heightCm, wanted.heightCm),
  };
}

const isStill = (a: Build, b: Build) =>
  Math.abs(a.thin - b.thin) + Math.abs(a.heavy - b.heavy) + Math.abs(a.tall - b.tall) < STILL &&
  Math.abs(a.heightCm - b.heightCm) < 0.05;

export default function Mannequin({ height, weight, onUnavailable }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const body = useRef({ height, weight });
  const dragFrom = useRef<number | null>(null);
  const [isCalm] = useState(prefersReducedMotion);

  // Draws only while something moves, then stops until the next change.
  const wake = useRef(() => {});

  useEffect(() => {
    wake.current = () => {
      const current = scene.current;
      if (!current || current.frame) return;
      const wanted = buildFor(current.model.volumes, body.current.height, body.current.weight);
      current.lastTime = performance.now();
      const tick = (now: number) => {
        const share = isCalm ? 1 : 1 - Math.exp(-(now - current.lastTime) / SETTLE_MS);
        current.lastTime = now;
        current.shown = approach(current.shown, wanted, share);
        current.turn += (current.wantedTurn - current.turn) * (dragFrom.current === null ? share : 1);
        const isDone = isStill(current.shown, wanted) && Math.abs(current.wantedTurn - current.turn) < STILL;
        current.renderer.draw(current.shown, current.turn);
        current.frame = isDone ? 0 : requestAnimationFrame(tick);
      };
      current.frame = requestAnimationFrame(tick);
    };
  }, [isCalm]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let isGone = false;

    loadMannequin()
      .then((model) => {
        if (isGone) return;
        const renderer = createMannequinRenderer(element, model);
        if (!renderer) throw new Error("WebGL 2 is not available");
        scene.current = {
          model,
          renderer,
          shown: buildFor(model.volumes, body.current.height, body.current.weight),
          turn: isCalm ? RESTING_TURN : ENTRANCE_TURN,
          wantedTurn: RESTING_TURN,
          frame: 0,
          lastTime: 0,
        };
        element.style.opacity = "1";
        wake.current();
      })
      .catch(() => {
        if (!isGone) onUnavailable();
      });

    const resize = new ResizeObserver(() => wake.current());
    resize.observe(element);
    element.addEventListener("webglcontextlost", onUnavailable);
    return () => {
      isGone = true;
      resize.disconnect();
      element.removeEventListener("webglcontextlost", onUnavailable);
      if (scene.current) cancelAnimationFrame(scene.current.frame);
      scene.current?.renderer.dispose();
      scene.current = null;
    };
  }, [isCalm, onUnavailable]);

  useEffect(() => {
    body.current = { height, weight };
    if (scene.current?.frame) {
      cancelAnimationFrame(scene.current.frame);
      scene.current.frame = 0;
    }
    wake.current();
  }, [height, weight]);

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragFrom.current === null || !scene.current) return;
    scene.current.wantedTurn += (event.clientX - dragFrom.current) * TURN_PER_PIXEL;
    dragFrom.current = event.clientX;
    wake.current();
  };
  const release = () => {
    dragFrom.current = null;
  };

  const label = ["Mannequin", height && `${height} cm`, weight && `${weight} kg`].filter(Boolean).join(", ");

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 h-[7%] w-[84%] max-w-44 -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/0.28),transparent)]"
      />
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragFrom.current = event.clientX;
        }}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        className="absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-500 active:cursor-grabbing"
      />
    </div>
  );
}
