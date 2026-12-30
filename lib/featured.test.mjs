import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { featuredProducts } = await loadTs(new URL("./featured.ts", import.meta.url));
const product = (id, rest = {}) => ({ id, isNew: false, soldOut: false, ...rest });
const ids = (products) => products.map(({ id }) => id);

const shop = [product("plain"), product("new", { isNew: true }), product("gone", { isNew: true, soldOut: true }), product("campaign"), product("second")];

test("shows the campaign's products first, in its own order, then the new ones, then the others", () => {
  assert.deepEqual(ids(featuredProducts(shop, ["second", "campaign"], 9)), ["second", "campaign", "new", "plain", "gone"]);
});

test("puts what is sold out last, even when the campaign asks for it", () => {
  assert.deepEqual(ids(featuredProducts(shop, ["gone"], 9)), ["new", "plain", "campaign", "second", "gone"]);
});

test("ignores a product that the shop no longer has, keeps to the limit and leaves the list untouched", () => {
  const before = ids(shop);
  assert.deepEqual(ids(featuredProducts(shop, ["removed", "campaign"], 2)), ["campaign", "new"]);
  assert.deepEqual(ids(shop), before);
  assert.deepEqual(featuredProducts([], ["campaign"], 4), []);
});
