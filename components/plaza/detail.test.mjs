import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { paced, startingDetail } = await loadTs(new URL("./detail.ts", import.meta.url));

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 0.01, `${actual} is not ${expected}`);
const after = (detail, frames, ms, finest = 2) => Array.from({ length: frames }).reduce((now) => paced(now, ms, finest), detail);
const laptop = () => startingDetail({ width: 1440, height: 900 }, 2);

test("a phone starts fully sharp, a large screen with as many pixels as a small card keeps up with", () => {
  assert.equal(startingDetail({ width: 390, height: 844 }, 2).density, 2);
  close(laptop().density, 1.24);
  close(startingDetail({ width: 1920, height: 1080 }, 1).density, 0.98);
  assert.equal(startingDetail({ width: 3840, height: 2160 }, 1).density, 0.8);
  assert.equal(startingDetail({ width: 3840, height: 2160 }, 0.75).density, 0.75);
});

test("a few long frames change nothing, mostly long ones lower the picture one step at a time", () => {
  const start = laptop();
  assert.equal(after(after(start, 5, 60), 7, 16).density, start.density);
  close(after(start, 12, 40).density, start.density * 0.8);
  assert.equal(after(start, 200, 40).density, 0.8);
});

test("a finer picture is tried only after a long steady run, and never beyond the screen", () => {
  const start = laptop();
  assert.equal(after(start, 89, 14).density, start.density);
  close(after(start, 90, 14).density, start.density / 0.8);
  assert.equal(after(start, 2000, 7).density, 2);
});

test("after a finer picture that did not hold, the next try waits twice as long", () => {
  const back = after(after(laptop(), 90, 14), 12, 40);
  close(back.density, laptop().density);
  assert.equal(after(back, 90, 14).density, back.density);
  assert.ok(after(back, 180, 14).density > back.density);
});

test("neither slow nor steady, the picture stays as it is", () => {
  const start = laptop();
  assert.equal(after(start, 1000, 21).density, start.density);
  assert.ok(after(start, 1000, 21).seen.length <= start.patience);
});
