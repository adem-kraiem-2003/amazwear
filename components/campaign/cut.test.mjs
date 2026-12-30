import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { cutShare, cutShape } = await loadTs(new URL("./cut.ts", import.meta.url));

test("photos come one after the other, and each one is seen whole before the next", () => {
  const at = (progress) => [0, 1, 2].map((index) => cutShare(progress, index, 3));
  assert.deepEqual(at(0), [0, 0, 0]);
  assert.deepEqual(at(1), [1, 1, 1]);
  assert.deepEqual(at(1 / 3), [1, 0, 0]);
  for (let progress = 0; progress <= 1; progress += 0.01) assert.ok(at(progress).filter((share) => share > 0 && share < 1).length <= 1);
});

test("the edge leans by 36 degrees, whatever the size of the photo", () => {
  for (const [width, height] of [[390, 600], [900, 900]]) {
    const [top, , , bottom] = cutShape(0.5, width, height).match(/-?\d+(\.\d+)?px (?:0|\d+px)/g).map((point) => parseFloat(point));
    assert.ok(Math.abs((Math.atan2(top - bottom, height) * 180) / Math.PI - 36) < 0.1);
  }
});

test("a photo starts out of the frame and ends without any mask", () => {
  assert.ok(parseFloat(cutShape(0, 390, 600).split("(")[1]) >= 390 + 600 * 0.72);
  assert.equal(cutShape(1, 390, 600), "none");
});
