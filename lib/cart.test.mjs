import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { bagRows, cartUnits, restoreCartItems, withLine } = await loadTs(new URL("./cart.ts", import.meta.url));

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

const [A, B, C] = ["S", "M", "L"].map((size) => ({ ...LINE, size }));
const shown = (rows) => rows.map(({ item, isRemoved }) => (isRemoved ? `(${item.size})` : item.size)).join(" ");

test("puts a line at its place, or adds its pieces to the same variant", () => {
  assert.deepEqual(withLine([A, C], B, 1), [A, B, C]);
  assert.deepEqual(withLine([A], B, 1), [A, B]);
  assert.deepEqual(withLine([A, B], { ...B, quantity: 1 }, 0), [A, { ...B, quantity: 3 }]);
});

test("keeps removed lines where they were, so they can be brought back", () => {
  assert.equal(shown(bagRows([A, B, C], [])), "S M L");
  assert.equal(shown(bagRows([A, C], [{ item: B, index: 1 }])), "S (M) L");
  assert.equal(shown(bagRows([A], [{ item: C, index: 2 }, { item: B, index: 1 }])), "S (M) (L)");
  assert.equal(shown(bagRows([], [{ item: B, index: 1 }, { item: C, index: 2 }, { item: A, index: 0 }])), "(S) (M) (L)");
});

test("does not show a removed line twice once it is back in the bag", () => {
  assert.equal(shown(bagRows([A, B], [{ item: B, index: 1 }])), "S M");
});
