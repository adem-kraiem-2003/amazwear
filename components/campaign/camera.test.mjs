import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { stopAt, wordsAt, travel, viewOf, transformOf } = await loadTs(new URL("./camera.ts", import.meta.url));

const WHOLE = { x: 500, y: 700, width: 1400, turn: 0 };
const CHEST = { x: 620, y: 650, width: 300, turn: -5 };
const SLEEVE = { x: 170, y: 770, width: 400, turn: 30 };

test("each stop is held for a moment, and the camera is between two stops the rest of the time", () => {
  assert.equal(stopAt(-1, 3), 0);
  assert.equal(stopAt(0.04, 3), 0);
  assert.equal(stopAt(1 / 3, 3), 1);
  assert.equal(stopAt(1 / 3 + 0.03, 3), 1);
  assert.equal(stopAt(2 / 3, 3), 2);
  assert.equal(stopAt(1, 3), 3);
  assert.equal(stopAt(2, 3), 3);
  assert.ok(stopAt(0.5, 3) > 1.4 && stopAt(0.5, 3) < 1.6);
});

test("the words of a detail wait until the camera is nearly on it", () => {
  assert.deepEqual([0, 0.5, 0.79, 0.8, 1.5, 1.79, 1.8, 2.8, 3].map(wordsAt), [0, 0, 0, 1, 1, 1, 2, 3, 3]);
});

test("the camera only goes forward", () => {
  const stops = Array.from({ length: 101 }, (_, i) => stopAt(i / 100, 3));
  assert.ok(stops.every((stop, i) => i === 0 || stop >= stops[i - 1]));
});

test("a journey starts and ends exactly on its two views", () => {
  for (const [from, to] of [[WHOLE, CHEST], [CHEST, SLEEVE], [SLEEVE, WHOLE]]) {
    for (const [share, view] of [[0, from], [1, to]]) {
      const reached = travel(from, to, share);
      for (const key of ["x", "y", "width", "turn"]) assert.ok(Math.abs(reached[key] - view[key]) < 1e-6, key);
    }
  }
});

test("between two close views the camera steps back, so that one sees where it goes", () => {
  assert.ok(travel(CHEST, SLEEVE, 0.5).width > 1.2 * Math.max(CHEST.width, SLEEVE.width));
});

test("a view that only gets closer goes there without a detour", () => {
  const closer = { ...WHOLE, width: 200 };
  const widths = [0, 0.25, 0.5, 0.75, 1].map((share) => travel(WHOLE, closer, share).width);
  assert.ok(widths.every((width, i) => i === 0 || width < widths[i - 1]));
  assert.equal(travel(WHOLE, closer, 0.5).x, WHOLE.x);
});

test("a detail fills the space it has, whichever side is the tighter", () => {
  const plane = { width: 1000, height: 1400 };
  const place = { x: 0.6, y: 0.5, width: 0.2, height: 0.1 };
  const wide = viewOf(place, plane, { width: 800, height: 700 }, 1600);
  assert.deepEqual([wide.x, wide.y, wide.turn], [600, 700, 0]);
  assert.equal(1600 / wide.width, 4);
  assert.equal(1600 / viewOf(place, plane, { width: 800, height: 280 }, 1600).width, 2);
});

test("the point looked at lands where it is wanted on the screen", () => {
  const view = { x: 600, y: 700, width: 400, turn: 0 };
  assert.equal(transformOf(view, { x: 300, y: 200 }, 1600), "translate(300px, 200px) rotate(0deg) scale(4) translate(-600px, -700px)");
});
