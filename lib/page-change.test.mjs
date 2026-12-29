import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { startPageChange, endPageChange } = await loadTs(new URL("./page-change.ts", import.meta.url));

const attributes = new Set();
globalThis.location = { href: "https://shop.test/collection?color=Black" };
globalThis.document = {
  documentElement: {
    toggleAttribute: (name, isSet) => (isSet ? attributes.add(name) : attributes.delete(name)),
    removeAttribute: (name) => attributes.delete(name),
  },
};
const isWaiting = () => attributes.has("data-page-change");

beforeEach(() => endPageChange("/collection"));

test("a link to another page starts the wait, its page ends it", () => {
  startPageChange("/product/ryvo-hoodie");
  assert.equal(isWaiting(), true);
  endPageChange("/product/ryvo-hoodie");
  assert.equal(isWaiting(), false);
});

test("a link to the page on screen has nothing to wait for", () => {
  startPageChange("/collection");
  assert.equal(isWaiting(), false);
  startPageChange("/collection?color=Olive#products");
  assert.equal(isWaiting(), false);
});

test("going back to the page on screen gives up the wait for the other one", () => {
  startPageChange("/product/ryvo-hoodie");
  startPageChange("/collection");
  assert.equal(isWaiting(), false);
});

test("the Back button changes the address first: the page on screen decides, not the address", () => {
  endPageChange("/product/ryvo-hoodie");
  startPageChange("https://shop.test/collection");
  assert.equal(isWaiting(), true);
});
