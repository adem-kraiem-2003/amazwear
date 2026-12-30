// The light of the plaza. Its sun is always the one of an equinox, when a day lasts from 6:00 to 18:00: those are the two
// hours the star's horizontal rays stand for, and the shadow of the blade reads the same hour in every season.

const LATITUDE = (36 * Math.PI) / 180;
const DEGREES_PER_HOUR = 15;
const HOURS_OF_LIGHT = 12;
const SUNRISE = 6;
const NOON = 12;
const TUNIS_UTC_OFFSET = 1;
// Nearer to the horizon, shadows would run to infinity.
const LOWEST_SUN = 77;

export type Direction = readonly [east: number, north: number, up: number];

const wrap = (value: number, length: number) => ((value % length) + length) % length;

/** The hour in Tunisia, from 0 to 24. The country keeps the same offset all year. */
export function tunisHour(now: Date): number {
  return wrap(now.getUTCHours() + TUNIS_UTC_OFFSET + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600, 24);
}

export function clockLabel(hour: number): string {
  const minutes = Math.floor(wrap(hour, 24) * 60 + 1e-6);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function isNight(hour: number): boolean {
  const time = wrap(hour, 24);
  return time < SUNRISE || time >= SUNRISE + HOURS_OF_LIGHT;
}

/** The hour the star shows, from 6 to 18: at night its course starts again, on the negative of the plaza. */
export function dialHour(hour: number): number {
  return SUNRISE + wrap(hour - SUNRISE, HOURS_OF_LIGHT);
}

/** Towards the light. */
export function sunDirection(hour: number): Direction {
  const time = dialHour(hour);
  const angle = Math.max(-LOWEST_SUN, Math.min(LOWEST_SUN, (time - NOON) * DEGREES_PER_HOUR)) * (Math.PI / 180);
  return [-Math.sin(angle), -Math.sin(LATITUDE) * Math.cos(angle), Math.cos(LATITUDE) * Math.cos(angle)];
}
