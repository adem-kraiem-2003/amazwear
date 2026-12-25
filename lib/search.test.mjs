import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { searchProducts } = await loadTs(new URL("./search.ts", import.meta.url));

const product = (name, category, ...colors) => ({ name, category, colors: colors.map((color) => ({ name: color, hex: "#000000" })) });
const hoodie = product("FG Robinson 5 Hoodie", "hoodies", "Black", "Cream");
const jacket = product("Colour Block Zip Jacket", "jackets", "Black", "Blue Grey");
const all = [hoodie, jacket];
const found = (query) => searchProducts(all, query).map((item) => item.name);

test("shows everything for an empty or blank search", () => {
  assert.deepEqual(searchProducts(all, ""), all);
  assert.deepEqual(searchProducts(all, "   "), all);
});

test("matches part of a name whatever the case or accents", () => {
  assert.deepEqual(found("robin"), [hoodie.name]);
  assert.deepEqual(found("ZIP"), [jacket.name]);
  assert.deepEqual(found("Jâcket"), [jacket.name]);
});

test("matches a colour or a category", () => {
  assert.deepEqual(found("cream"), [hoodie.name]);
  assert.deepEqual(found("jackets"), [jacket.name]);
});

test("needs every word of the search to match", () => {
  assert.deepEqual(found("black hoodie"), [hoodie.name]);
  assert.deepEqual(found("cream jacket"), []);
});
