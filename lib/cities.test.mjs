import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { CITIES } = await loadTs(new URL("./cities.ts", import.meta.url));
const { GOVERNORATES } = await loadTs(new URL("./governorates.ts", import.meta.url));

test("lists the cities of each governorate the form offers, and of no other", () => {
  assert.deepEqual(Object.keys(CITIES), GOVERNORATES);
});

test("holds the whole delivery list", () => {
  assert.equal(Object.values(CITIES).flat().length, 255);
});

test("never offers a city twice in a governorate", () => {
  for (const [governorate, cities] of Object.entries(CITIES)) {
    assert.equal(new Set(cities).size, cities.length, governorate);
  }
});

test("lists each governorate's cities in alphabetical order, as a menu is read", () => {
  const { compare } = new Intl.Collator("fr");
  for (const [governorate, cities] of Object.entries(CITIES)) {
    assert.deepEqual(cities, cities.toSorted(compare), governorate);
  }
});

test("keeps every name within what the order form sends", () => {
  for (const city of Object.values(CITIES).flat()) {
    assert.ok(city === city.trim() && city.length > 0 && city.length <= 60, city);
  }
});
