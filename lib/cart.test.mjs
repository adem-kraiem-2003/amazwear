import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { restoreCartItems, cartUnits } = await loadTs(new URL("./cart.ts", import.meta.url));

const LINE = { id: "tee", name: "Tee", price: 55, image: "/tee.jpg", color: "Noir", size: "M", quantity: 2 };

test("brings back the saved lines unchanged", () => {
  const restored = restoreCartItems({ cartItems: [LINE, { ...LINE, size: "L", colorHex: "#000" }] });
  assert.equal(restored.length, 2);
  assert.equal(restored[0], LINE);
});

test("starts empty when nothing usable was saved", () => {
  for (const saved of [undefined, null, "x", 3, {}, { cartItems: "x" }, { cartItems: null }]) {
    assert.deepEqual(restoreCartItems(saved), [], JSON.stringify(saved));
  }
});

test("drops damaged lines and keeps the good ones", () => {
  const damaged = [
    null,
    "tee",
    { ...LINE, id: 4 },
    { ...LINE, price: "55" },
    { ...LINE, price: -1 },
    { ...LINE, quantity: 0 },
    { ...LINE, quantity: 1.5 },
    { ...LINE, size: undefined },
    { ...LINE, image: undefined },
  ];
  assert.deepEqual(restoreCartItems({ cartItems: [...damaged, LINE] }), [LINE]);
});

test("counts pieces, not lines", () => {
  assert.equal(cartUnits([]), 0);
  assert.equal(cartUnits([LINE, { ...LINE, size: "L", quantity: 3 }]), 5);
});
