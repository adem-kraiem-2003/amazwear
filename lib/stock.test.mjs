import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { sizesInStock, colorsInStock, keepSize, openingColor, openingSize, blockedLabel } = await loadTs(new URL("./stock.ts", import.meta.url));

const PRODUCT = {
  colors: [{ name: "Noir", hex: "#000" }, { name: "Blanc", hex: "#fff" }],
  sizes: ["S", "M", "L"],
  availableSizes: { Noir: [], Blanc: ["L", "M"] },
};

test("offers the sizes in stock for a colour, in the order of the product", () => {
  assert.deepEqual(sizesInStock(PRODUCT, "Blanc"), ["M", "L"]);
  assert.deepEqual(sizesInStock(PRODUCT, "Noir"), []);
  assert.deepEqual(sizesInStock(PRODUCT, "Rouge"), []);
});

test("offers nothing on a sold-out product", () => {
  assert.deepEqual(sizesInStock({ ...PRODUCT, soldOut: true }, "Blanc"), []);
});

test("keeps every size selectable when the API sends no availability", () => {
  assert.deepEqual(sizesInStock({ ...PRODUCT, availableSizes: undefined }, "Noir"), ["S", "M", "L"]);
});

test("names the colours that still have a size", () => {
  assert.deepEqual(colorsInStock(PRODUCT, "L"), [{ name: "Blanc", hex: "#fff" }]);
  assert.deepEqual(colorsInStock(PRODUCT, "S"), []);
  assert.deepEqual(colorsInStock({ ...PRODUCT, soldOut: true }, "L"), []);
});

test("picks a size for the shopper only when it is the only one in stock", () => {
  assert.equal(openingSize(PRODUCT), "");
  assert.equal(openingSize({ ...PRODUCT, availableSizes: { Blanc: ["L"] } }), "L");
  assert.equal(openingSize({ ...PRODUCT, sizes: ["M"], availableSizes: undefined }), "M");
  assert.equal(openingSize({ ...PRODUCT, soldOut: true }), "");
  assert.equal(openingSize(PRODUCT, "Noir"), "");
});

test("never swaps the size on screen for another one", () => {
  assert.equal(keepSize(["M", "L"], "L"), "L");
  assert.equal(keepSize(["S", "L"], "M"), "");
  assert.equal(keepSize([], "M"), "");
});

test("opens on the first colour that can be bought", () => {
  assert.equal(openingColor(PRODUCT), "Blanc");
  assert.equal(openingColor({ ...PRODUCT, soldOut: true }), "Noir");
  assert.equal(openingColor({ ...PRODUCT, colors: [] }), "");
});

test("says why a choice cannot be bought yet", () => {
  assert.equal(blockedLabel(true, "Noir", "M"), "Sold out");
  assert.equal(blockedLabel(false, "", ""), "Unavailable");
  assert.equal(blockedLabel(false, "Noir", ""), "Choose a size");
  assert.equal(blockedLabel(false, "Noir", "M"), undefined);
});
