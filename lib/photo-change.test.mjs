import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { changePhoto, whenDrawable } = await loadTs(new URL("./photo-change.ts", import.meta.url));

test("starts from the photo shown and waits for the new one", () => {
  assert.deepEqual(changePhoto(null, 0, 3), { from: 0, to: 3, isReady: false });
});

test("keeps the photo still on screen when another one is chosen before the first arrives", () => {
  const waiting = { from: 0, to: 3, isReady: false };
  assert.deepEqual(changePhoto(waiting, 3, 5), { from: 0, to: 5, isReady: false });
});

test("has nothing to change when the shopper comes back to the photo still on screen", () => {
  assert.equal(changePhoto({ from: 0, to: 3, isReady: false }, 3, 0), null);
});

test("starts from the new photo once the old one is leaving", () => {
  assert.deepEqual(changePhoto({ from: 0, to: 3, isReady: true }, 3, 0), { from: 3, to: 0, isReady: false });
});

test("waits for the photo to be decoded", async () => {
  let isDecoded = false;
  await whenDrawable({ decode: async () => { isDecoded = true; } });
  assert.equal(isDecoded, true);
});

test("does not hold the page for a photo that is missing, broken or too slow", async () => {
  await whenDrawable(null);
  await whenDrawable({ decode: () => Promise.reject(new Error("broken")) });
  await whenDrawable({ decode: () => new Promise(() => {}) }, 5);
});
