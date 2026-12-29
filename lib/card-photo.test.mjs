import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { cardPhoto, noteCardPhoto } = await loadTs(new URL("./card-photo.ts", import.meta.url));

test("knows nothing about a product opened without its card", () => {
  assert.equal(cardPhoto("hoodie"), undefined);
});

test("remembers the last photo each card showed", () => {
  noteCardPhoto("hoodie", "olive.jpg");
  noteCardPhoto("jacket", "red.jpg");
  noteCardPhoto("hoodie", "black.jpg", true);
  assert.deepEqual(cardPhoto("hoodie"), { src: "black.jpg", isPicked: true });
  assert.deepEqual(cardPhoto("jacket"), { src: "red.jpg", isPicked: false });
});

test("keeps the last photo when a card has none", () => {
  noteCardPhoto("hoodie", undefined);
  assert.equal(cardPhoto("hoodie").src, "black.jpg");
});
