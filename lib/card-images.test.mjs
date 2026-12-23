import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { cardImages } = await loadTs(new URL("./card-images.ts", import.meta.url));

const color = (name) => ({ name, hex: "#000000" });

test("shows the first photo of each colour, in the order of the colours", () => {
  const product = {
    images: ["cover.jpg"],
    colors: [color("Olive"), color("Black")],
    colorImages: { Black: ["black-1.jpg", "black-2.jpg"], Olive: ["olive-1.jpg", "olive-2.jpg"] },
  };
  assert.deepEqual(cardImages(product), ["olive-1.jpg", "black-1.jpg"]);
});

test("shows every photo of a product sold in a single colour", () => {
  const product = {
    images: ["cover.jpg"],
    colors: [color("Olive")],
    colorImages: { Olive: ["olive-1.jpg", "olive-2.jpg"] },
  };
  assert.deepEqual(cardImages(product), ["olive-1.jpg", "olive-2.jpg"]);
});

test("uses the general photo for a colour without its own, once", () => {
  const product = {
    images: ["cover.jpg"],
    colors: [color("Olive"), color("Black"), color("Blue")],
    colorImages: { Black: ["black-1.jpg"] },
  };
  assert.deepEqual(cardImages(product), ["cover.jpg", "black-1.jpg"]);
});

test("keeps the general photos when no colour has its own", () => {
  const colors = [color("Olive"), color("Black")];
  assert.deepEqual(cardImages({ images: ["a.jpg", "b.jpg"], colors }), ["a.jpg", "b.jpg"]);
  assert.deepEqual(cardImages({ images: ["a.jpg", "b.jpg"], colors: [], colorImages: {} }), ["a.jpg", "b.jpg"]);
});

test("returns nothing for a product without photos", () => {
  assert.deepEqual(cardImages({ images: [], colors: [color("Olive")], colorImages: {} }), []);
});
