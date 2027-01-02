import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { cartTotal, buildOrderPayload, deliveryOf, missingVariantItems, describeErrors, nextSteps, orderFailureMessage, tooManyItemsMessage } =
  await loadTs(new URL("./order.ts", import.meta.url));

const line = (over = {}) => ({
  id: "test", name: "test", price: 55, image: "", color: "#441717", size: "L", quantity: 1, ...over,
});
const form = {
  fullName: "Amina Benali", phone: "0550000000", governorate: "Alger",
  city: "Alger Centre", address: "1 rue des Tests", note: "",
};

test("totals price times quantity, rounded to cents like the server", () => {
  assert.equal(cartTotal([line({ price: 0.1 }), line({ price: 0.2 })]), 0.3);
  assert.equal(cartTotal([line({ price: 95.98, quantity: 3 })]), 287.94);
  assert.equal(cartTotal([]), 0);
});

test("builds the order payload the API expects", () => {
  assert.deepEqual(buildOrderPayload(form, [line({ quantity: 2 })]), {
    ...form,
    cartItems: [{ id: "test", color: "#441717", size: "L", quantity: 2, price: 55 }],
  });
});

test("keeps where the order goes, without the note, for the confirmation page", () => {
  const typed = { ...form, fullName: " Amina Benali ", city: "La Marsa ", address: " 1 rue des Tests", note: "Ring twice" };
  assert.deepEqual(deliveryOf(typed), {
    fullName: "Amina Benali", governorate: "Alger", city: "La Marsa", address: "1 rue des Tests",
  });
});

test("lists the lines the API would reject for lacking a colour or a size", () => {
  const items = [line(), line({ name: "nike", color: "", size: "" }), line({ name: "tee", size: "" })];
  assert.deepEqual(missingVariantItems(items).map((item) => item.name), ["nike", "tee"]);
});

test("flattens the API's nested validation errors into messages", () => {
  assert.deepEqual(
    describeErrors({ cartItems: [{ color: ["This field may not be blank."] }], phone: ["Too long."] }),
    ["This field may not be blank.", "Too long."]
  );
  assert.deepEqual(describeErrors("Boom"), ["Boom"]);
  assert.deepEqual(describeErrors(undefined), []);
});

test("says before sending that an order holds more than the ten items the server accepts", () => {
  assert.equal(tooManyItemsMessage([line({ quantity: 10 })]), null);
  assert.equal(
    tooManyItemsMessage([line({ quantity: 8 }), line({ size: "M", quantity: 4 })]),
    "An order is limited to 10 items. Remove 2 from your bag to continue."
  );
});

test("words a failed order for the customer, never as a bare status code", () => {
  assert.equal(orderFailureMessage(["Stock insuffisant."]), "We couldn't place your order: Stock insuffisant.");
  assert.equal(orderFailureMessage([]), "We couldn't place your order. Please try again in a moment.");
});

test("says so when the shop never answered, and that trying again is safe", () => {
  assert.match(orderFailureMessage(null), /couldn't reach the shop/);
  assert.match(orderFailureMessage(null), /won't be placed twice/);
});

test("tells the buyer what happens next, and which number will be called when it is known", () => {
  assert.deepEqual(nextSteps("+21698123456").map((step) => step.title), ["Phone confirmation", "Preparation and delivery"]);
  assert.match(nextSteps("+21698123456")[0].text, /call you on \+216\s98\s123\s456 to confirm/);
  assert.match(nextSteps(undefined)[0].text, /call you to confirm/);
  assert.match(nextSteps(undefined)[1].text, /pay on delivery/i);
});
