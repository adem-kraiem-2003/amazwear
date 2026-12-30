import { useSyncExternalStore } from "react";
import { isNight, tunisHour } from "../../lib/sun";

const TICK_MS = 15_000;
const MINUTES = 60;

const listeners = new Set<() => void>();
let chosen: number | null = null;
let shown: number | null = null;
let timer = 0;

const toTheMinute = (hour: number) => Math.floor(hour * MINUTES) / MINUTES;

function askedInAddress(): number | null {
  const asked = Number(new URLSearchParams(window.location.search).get("hour") ?? NaN);
  return asked >= 0 && asked < 24 ? asked : null;
}

function refresh(): void {
  const next = chosen ?? askedInAddress() ?? toTheMinute(tunisHour(new Date()));
  if (next === shown) return;
  shown = next;
  document.documentElement.dataset.sky = isNight(next) ? "night" : "day";
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) timer = window.setInterval(refresh, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.clearInterval(timer);
  };
}

export function plazaHour(): number {
  if (shown === null) refresh();
  return shown ?? 0;
}

/** Another hour than the real one, or null to come back to it. */
export function choosePlazaHour(hour: number | null): void {
  chosen = hour;
  refresh();
}

export const isHourChosen = (): boolean => chosen !== null;

export const onPlazaHour = subscribe;

/** null until the page is alive: the server doesn't know what time it will be read. */
export function usePlazaHour(): number | null {
  return useSyncExternalStore(subscribe, plazaHour, () => null);
}
