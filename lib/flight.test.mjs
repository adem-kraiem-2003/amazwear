import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { flightTo, shiftTo } = await loadTs(new URL("./flight.ts", import.meta.url));

test("brings the middle of a button to the middle of the screen", () => {
  const button = { left: 20, top: 700, width: 350, height: 48 };
  const screen = { left: 0, top: 0, width: 390, height: 844 };
  assert.deepEqual(shiftTo(button, screen), { x: 0, y: 422 - 724 });
  assert.deepEqual(shiftTo(screen, button), { x: 0, y: 724 - 422 });
});

test("lands a logo exactly on a smaller one, without stretching it", () => {
  const large = { left: 43, top: 346.6, width: 304.2, height: 124.09 };
  const small = { left: 136.2, top: 8, width: 117.67, height: 48 };
  const { x, y, scale } = flightTo(large, small);
  assert.equal(large.left + x, small.left);
  assert.equal(large.top + y, small.top);
  assert.ok(Math.abs(large.width * scale - small.width) < 1e-9);
  assert.ok(Math.abs(large.height * scale - small.height) < 0.05);
});
