import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { quickAdd } = await loadTs(new URL("./quick-add.ts", import.meta.url));

const product = (over = {}) => ({
  id: "test", name: "Test", price: 55, images: ["front.png", "back.png"],
  colors: [{ name: "#441717", hex: "#441717" }], ...over,
});

test("adds the only variant of a product in one tap", () => {
  const onlyVariant = { color: "#441717", colorHex: "#441717", size: "L" };
  assert.deepEqual(quickAdd(product({ onlyVariant })), {
    kind: "add",
    line: {
      id: "test", name: "Test", price: 55, image: "front.png",
      color: "#441717", colorHex: "#441717", size: "L",
    },
  });
});

test("sends the shopper to choose while several variants exist", () => {
  assert.deepEqual(quickAdd(product({ onlyVariant: null })), { kind: "choose" });
});

test("never guesses a variant the list did not report", () => {
  assert.deepEqual(quickAdd(product()), { kind: "choose" });
});

test("offers nothing for a product without any variant, which could not be ordered", () => {
  assert.deepEqual(quickAdd(product({ colors: [], onlyVariant: null })), { kind: "unavailable" });
});

test("offers nothing for a sold-out product, even with a single variant", () => {
  const onlyVariant = { color: "#441717", colorHex: "#441717", size: "L" };
  assert.deepEqual(quickAdd(product({ onlyVariant, soldOut: true })), { kind: "unavailable" });
});
