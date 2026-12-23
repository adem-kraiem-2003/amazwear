import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { trappedFocusIndex } = await loadTs(new URL("./focus.ts", import.meta.url));

test("moves to the next element and wraps to the first", () => {
  assert.equal(trappedFocusIndex(0, 3, false), 1);
  assert.equal(trappedFocusIndex(2, 3, false), 0);
});

test("moves backwards and wraps to the last", () => {
  assert.equal(trappedFocusIndex(2, 3, true), 1);
  assert.equal(trappedFocusIndex(0, 3, true), 2);
});

test("enters the panel from its edge when nothing inside has focus", () => {
  assert.equal(trappedFocusIndex(-1, 3, false), 0);
  assert.equal(trappedFocusIndex(-1, 3, true), 2);
});

test("has nowhere to go in an empty panel", () => {
  assert.equal(trappedFocusIndex(-1, 0, false), -1);
});
