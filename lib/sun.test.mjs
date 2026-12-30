import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { clockLabel, dialHour, isNight, sunDirection, tunisHour } = await loadTs(new URL("./sun.ts", import.meta.url));

const close = (actual, expected, margin = 1e-6) => assert.ok(Math.abs(actual - expected) <= margin, `${actual} is not ${expected}`);
// Where the shadow of the blade falls, in degrees from north, clockwise.
const shadowOfBlade = (hour) => {
  const slope = Math.tan((36 * Math.PI) / 180);
  const [east, north, up] = sunDirection(hour);
  return (Math.atan2((-east / up) * slope, 1 - (north / up) * slope) * 180) / Math.PI;
};

test("reads the hour of Tunisia, one hour ahead of universal time, past midnight too", () => {
  close(tunisHour(new Date("2026-07-01T09:30:00Z")), 10.5);
  close(tunisHour(new Date("2026-12-30T23:15:00Z")), 0.25);
});

test("writes the hour like a clock", () => {
  assert.equal(clockLabel(9.25), "09:15");
  assert.equal(clockLabel(24), "00:00");
  assert.equal(clockLabel(23 + 59 / 60), "23:59");
});

test("the night goes from 18:00 to 6:00 and follows the same course as the day", () => {
  assert.deepEqual([5.99, 6, 12, 17.99, 18, 0].map(isNight), [true, false, false, false, true, true]);
  assert.equal(dialHour(21), 9);
  assert.equal(dialHour(3), 15);
  assert.deepEqual(sunDirection(21), sunDirection(9));
});

test("the sun is a direction, in the south at noon and never on the horizon", () => {
  const [east, north, up] = sunDirection(12);
  close(east, 0);
  assert.ok(north < 0 && up > 0.8);
  for (let hour = 0; hour < 24; hour += 0.25) {
    const sun = sunDirection(hour);
    close(Math.hypot(...sun), 1);
    assert.ok(sun[2] > 0.15);
  }
});

test("the blade at 36 degrees reads the hour: its shadow follows the sundial's formula", () => {
  for (const hour of [8, 9, 10, 11, 12, 13, 14, 15, 16]) {
    const angle = ((hour - 12) * 15 * Math.PI) / 180;
    close(shadowOfBlade(hour), (Math.atan(Math.tan(angle) * Math.sin((36 * Math.PI) / 180)) * 180) / Math.PI, 1e-6);
  }
});

test("at eight and at four, the shadow lies on the star's short rays", () => {
  close(shadowOfBlade(16), 45, 1);
  close(shadowOfBlade(8), -45, 1);
});
