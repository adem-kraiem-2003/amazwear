import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { validateShipping, SHIPPING_FIELDS } = await loadTs(new URL("./shipping.ts", import.meta.url));

const FILLED = {
  fullName: "Amina Ben Ali",
  phone: "98 123 456",
  governorate: "Tunis",
  city: "La Marsa",
  address: "1 rue des Tests",
  note: "",
};

test("accepts a filled form without a note", () => {
  assert.deepEqual(validateShipping(FILLED), {});
});

test("names every missing field, in the order shown on screen", () => {
  const errors = validateShipping({ fullName: " ", phone: "", governorate: "", city: "", address: "", note: "" });
  assert.deepEqual(SHIPPING_FIELDS.filter((field) => errors[field]), [...SHIPPING_FIELDS]);
});

test("asks for a city to be chosen, since there is a list", () => {
  assert.equal(validateShipping({ ...FILLED, city: "" }).city, "Choose your city.");
});

test("says what a valid phone number looks like", () => {
  const errors = validateShipping({ ...FILLED, phone: "x1" });
  assert.deepEqual(Object.keys(errors), ["phone"]);
  assert.match(errors.phone, /98 123 456/);
});
