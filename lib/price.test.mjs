import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { formatPrice, priceLabel, oldPriceLabel, STORE_CURRENCY } = await loadTs(new URL("./price.ts", import.meta.url));
const plainSpaces = (text) => text.replace(/\s/g, " ");

test("formats the store currency as Tunisian dinars", () => {
  assert.equal(STORE_CURRENCY, "DT");
  assert.equal(plainSpaces(formatPrice(58)), "58,00 DT");
  assert.equal(plainSpaces(formatPrice(95.98, "DT")), "95,98 DT");
  assert.equal(plainSpaces(formatPrice(1245.5)), "1 245,50 DT");
});

test("uses only non-breaking spaces so server and browser render the same text", () => {
  assert.doesNotMatch(formatPrice(1245.5), /[^\S\u00a0]/);
});

test("shows nothing for a product whose price is not set", () => {
  assert.equal(priceLabel(0, "DT"), "");
  assert.equal(plainSpaces(priceLabel(55)), "55,00 DT");
});

test("writes the product's own currency label after the amount", () => {
  assert.equal(plainSpaces(formatPrice(10, "points")), "10,00 points");
});

test("shows an old price only when it is higher than the one paid", () => {
  assert.equal(plainSpaces(oldPriceLabel(55, 70, "DT")), "70,00 DT");
  assert.equal(oldPriceLabel(55, null, "DT"), "");
  assert.equal(oldPriceLabel(55, 55, "DT"), "");
  assert.equal(oldPriceLabel(55, 40, "DT"), "");
  assert.equal(oldPriceLabel(0, 70, "DT"), "");
});
