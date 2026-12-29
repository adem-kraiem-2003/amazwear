import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { placeOver, scrollUnderFinger } = await loadTs(new URL("./photo-zoom.ts", import.meta.url));

const PHOTO = { left: 0, top: 64, width: 400, height: 500 };
const LARGE = { width: 1000, height: 1250 };

test("keeps the touched point of the photo under the finger", () => {
  const finger = { x: 300, y: 314 };
  const { left, top } = scrollUnderFinger(finger, PHOTO, LARGE);
  assert.equal(left + finger.x, LARGE.width * 0.75);
  assert.equal(top + finger.y, LARGE.height * 0.5);
});

test("draws the large photo exactly over the one in the page", () => {
  assert.equal(placeOver(PHOTO, { ...LARGE, left: -450, top: -311 }), "translate(450px, 375px) scale(0.4)");
});
