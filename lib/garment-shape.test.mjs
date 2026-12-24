import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { blend, dimensionLines, frame, hoodieShape, outline, ownedBody, ribbing, seams } = await loadTs(
  new URL("./garment-shape.ts", import.meta.url),
);

const M = { chest: 58.5, length: 69, shoulder: 56, sleeve: 59.5, hem: 50.5 };
const XXL = { chest: 66, length: 75, shoulder: 62, sleeve: 64, hem: 58 };
const lengthOf = ([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1);

test("draws every dimension at its real length", () => {
  const lines = dimensionLines(M);
  for (const key of Object.keys(M)) assert.ok(Math.abs(lengthOf(lines[key]) - M[key]) < 1e-9, key);
});

test("draws no garment when a measurement is missing", () => {
  assert.equal(hoodieShape({ chest: 58, length: 69 }), null);
  assert.deepEqual(hoodieShape({ ...M, extra: 4 }), M);
});

test("draws a symmetrical outline from one side of the neck to the other", () => {
  const path = outline(M);
  assert.ok(path.startsWith("M10.00 0.00") && path.endsWith("-10.00 0.00"));
  const numbers = path.match(/-?\d+\.\d+/g).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0);
  assert.equal(Math.min(...xs), -Math.max(...xs));
});

test("produces only finite coordinates", () => {
  for (const path of [outline(M), seams(XXL), ribbing(M), ownedBody(60, 70, M)]) assert.doesNotMatch(path, /NaN|Infinity/);
});

test("keeps every size inside one frame", () => {
  const box = frame([M, XXL]);
  assert.ok(box.x + box.width > dimensionLines(XXL).sleeve[2]);
  assert.ok(box.y + box.height > XXL.length + 4);
});

test("moves from one size to another", () => {
  assert.deepEqual(blend(M, XXL, 0), M);
  assert.deepEqual(blend(M, XXL, 1), XXL);
  assert.equal(blend(M, XXL, 0.5).chest, 62.25);
});
