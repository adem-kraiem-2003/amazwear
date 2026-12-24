import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { adviseSize, parseNumber, usableGuide } = await loadTs(new URL("./size-check.ts", import.meta.url));

const FIT = [
  { size: "S", height: [160, 170], weight: [50, 62] },
  { size: "M", height: [168, 176], weight: [60, 72] },
  { size: "L", height: [174, 182], weight: [70, 82] },
  { size: "XL", height: [180, 188], weight: [80, 95] },
];
const GUIDE = {
  fit: FIT,
  measures: ["chest", "length"],
  sizes: [{ size: "M", values: { chest: 58.5, length: 69 } }],
};

test("answers the size that both height and weight point to", () => {
  assert.deepEqual(adviseSize(FIT, 165, 55), { size: "S", basis: "both", byHeight: "S", byWeight: "S" });
  assert.equal(adviseSize(FIT, 178, 76).size, "L");
});

test("picks the best centred size where ranges overlap, the larger on a tie", () => {
  assert.equal(adviseSize(FIT, 169, 60).size, "S");
  assert.equal(adviseSize(FIT, 175, 71).size, "L");
});

test("takes the larger size when height and weight disagree", () => {
  assert.deepEqual(adviseSize(FIT, 165, 90), { size: "XL", basis: "split", byHeight: "S", byWeight: "XL" });
  assert.deepEqual(adviseSize(FIT, 186, 55), { size: "XL", basis: "split", byHeight: "XL", byWeight: "S" });
});

test("names which measure decided when the other is off the table", () => {
  assert.deepEqual(adviseSize(FIT, 200, 76), { size: "L", basis: "weight", byHeight: "", byWeight: "L" });
  assert.deepEqual(adviseSize(FIT, 165, 150), { size: "S", basis: "height", byHeight: "S", byWeight: "" });
});

test("answers nothing outside the whole table", () => {
  assert.equal(adviseSize(FIT, 210, 140), null);
  assert.equal(adviseSize([], 175, 70), null);
});

test("reads what people type and refuses the rest", () => {
  const range = { min: 30, max: 200 };
  assert.equal(parseNumber(" 72,5 ", range), 72.5);
  for (const text of ["", "abc", "-60", "6", "999", "60kg", "1e2"]) assert.equal(parseNumber(text, range), null);
});

test("shows no guide when there is nothing to show", () => {
  assert.equal(usableGuide(null), null);
  assert.equal(usableGuide(undefined), null);
  assert.equal(usableGuide({ ...GUIDE, sizes: [] }), null);
  assert.equal(usableGuide({ ...GUIDE, measures: ["pocketDepth"] }), null);
  assert.deepEqual(usableGuide({ ...GUIDE, measures: ["chest", "pocketDepth"] }).measures, ["chest"]);
});

test("shows no guide when there is nothing to show", () => {
  assert.equal(usableGuide(null), null);
  assert.equal(usableGuide(undefined), null);
  assert.equal(usableGuide({ ...GUIDE, sizes: [] }), null);
  assert.equal(usableGuide({ ...GUIDE, measures: ["pocketDepth"] }), null);
  assert.deepEqual(usableGuide({ ...GUIDE, measures: ["chest", "pocketDepth"] }).measures, ["chest"]);
  assert.deepEqual(usableGuide({ ...GUIDE, fit: undefined }).fit, []);
});
