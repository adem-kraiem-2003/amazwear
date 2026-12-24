import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const {
  chestRooms, closestToOwned, describeGap, formatMeasure, garmentWords, matchKeys, parseMeasure, sizeForChest, usableGuide,
} = await loadTs(new URL("./size-check.ts", import.meta.url));

const RANGE = { min: 20, max: 200 };
const GUIDE = {
  garment: "hoodie",
  tolerance: null,
  chestRoom: { min: 14, max: 22 },
  measures: ["chest", "length"],
  sizes: [
    { size: "S", values: { chest: 56, length: 67 } },
    { size: "M", values: { chest: 58.5, length: 69 } },
    { size: "L", values: { chest: 61, length: 71 } },
  ],
};

test("finds the size that matches the customer's own garment", () => {
  assert.deepEqual(closestToOwned(GUIDE, { chest: 61, length: 74 }), { size: "L", between: null, close: true });
  assert.deepEqual(closestToOwned(GUIDE, { chest: 56.5, length: 71 }), { size: "S", between: null, close: true });
});

test("names both sizes when the width sits between them, and lets length decide", () => {
  assert.deepEqual(closestToOwned(GUIDE, { chest: 59.8, length: 69 }), { size: "M", between: ["M", "L"], close: true });
  assert.deepEqual(closestToOwned(GUIDE, { chest: 59.7, length: 72 }), { size: "L", between: ["M", "L"], close: true });
});

test("says so when no size is close", () => {
  assert.deepEqual(closestToOwned(GUIDE, { chest: 80, length: 80 }), { size: "L", between: null, close: false });
  assert.deepEqual(closestToOwned(GUIDE, { chest: 45, length: 60 }), { size: "S", between: null, close: false });
});

test("answers nothing until both measurements are given", () => {
  assert.equal(closestToOwned(GUIDE, { chest: 60 }), null);
  assert.equal(closestToOwned(GUIDE, { chest: 60, length: null }), null);
});

test("works with a single size", () => {
  const one = { ...GUIDE, sizes: [GUIDE.sizes[1]] };
  assert.equal(closestToOwned(one, { chest: 60, length: 70 }).size, "M");
  assert.equal(closestToOwned(one, { chest: 70, length: 70 }).close, false);
});

test("states the gap from the customer's side", () => {
  assert.equal(describeGap(GUIDE, "L", { chest: 60, length: 72 }, "cm"), "1 cm wider, 1 cm shorter.");
  assert.equal(describeGap(GUIDE, "L", { chest: 61.2, length: 69 }, "cm"), "Same width, 2 cm longer.");
  assert.equal(describeGap(GUIDE, "L", { chest: 61, length: 71 }, "cm"), "Same width and length as yours.");
  assert.equal(describeGap(GUIDE, "L", { chest: 58.46, length: 71 }, "in"), "1 in wider, same length.");
});

test("compares trousers by waist and outseam", () => {
  const trousers = { ...GUIDE, garment: "trousers", sizes: [{ size: "M", values: { waist: 40, outseam: 104 } }] };
  assert.deepEqual(matchKeys(trousers), ["waist", "outseam"]);
  assert.equal(matchKeys({ ...trousers, sizes: [{ size: "M", values: { waist: 40 } }] }), null);
});

test("counts the room around the chest from the full garment, not the flat width", () => {
  assert.deepEqual(chestRooms(GUIDE, 100), [{ size: "S", room: 12 }, { size: "M", room: 17 }, { size: "L", room: 22 }]);
  assert.equal(sizeForChest(GUIDE, 100), "M");
  assert.equal(sizeForChest(GUIDE, 130), "");
  assert.equal(sizeForChest({ ...GUIDE, chestRoom: null }, 100), "");
});

test("reads what people type and refuses the rest", () => {
  assert.equal(parseMeasure(" 58,5 ", "cm", RANGE), 58.5);
  assert.equal(parseMeasure("24", "in", RANGE), 24 * 2.54);
  for (const text of ["", "abc", "-60", "6", "999", "60cm", "1e2"]) assert.equal(parseMeasure(text, "cm", RANGE), null);
});

test("shows centimetres and inches", () => {
  assert.equal(formatMeasure(58.5, "cm"), "58.5 cm");
  assert.equal(formatMeasure(61, "in"), "24 in");
});

test("shows no guide when there is nothing to show", () => {
  assert.equal(usableGuide(null), null);
  assert.equal(usableGuide(undefined), null);
  assert.equal(usableGuide({ ...GUIDE, sizes: [] }), null);
  assert.equal(usableGuide({ ...GUIDE, measures: ["pocketDepth"] }), null);
  assert.deepEqual(usableGuide({ ...GUIDE, measures: ["chest", "pocketDepth"] }).measures, ["chest"]);
});

test("names the garment in the customer's words", () => {
  assert.equal(garmentWords("hoodie").mine, "a hoodie");
  assert.equal(garmentWords("trousers").it, "them");
  assert.equal(garmentWords("scarf").mine, "one");
});
