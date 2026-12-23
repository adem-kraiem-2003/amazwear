import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { orderKeyFor, forgetOrderKey } = await loadTs(new URL("./order-key.ts", import.meta.url));

const ORDER = { fullName: "Amina Benali", phone: "+21698123456", cartItems: [{ id: "tee", quantity: 1 }] };

function memoryStore() {
  const values = new Map();
  return {
    values,
    getItem: (name) => values.get(name) ?? null,
    setItem: (name, value) => void values.set(name, value),
    removeItem: (name) => void values.delete(name),
  };
}

const blockedStore = {
  getItem: () => { throw new Error("blocked"); },
  setItem: () => { throw new Error("blocked"); },
  removeItem: () => { throw new Error("blocked"); },
};

beforeEach(() => forgetOrderKey(memoryStore()));

test("keeps one key for the same order, also after a reload", () => {
  const store = memoryStore();
  const key = orderKeyFor(ORDER, store);
  assert.match(key, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(orderKeyFor({ ...ORDER }, store), key);
});

test("gives a changed order its own key", () => {
  const store = memoryStore();
  const key = orderKeyFor(ORDER, store);
  assert.notEqual(orderKeyFor({ ...ORDER, cartItems: [{ id: "tee", quantity: 2 }] }, store), key);
});

test("starts again once the order is placed", () => {
  const store = memoryStore();
  const key = orderKeyFor(ORDER, store);
  forgetOrderKey(store);
  assert.notEqual(orderKeyFor(ORDER, store), key);
});

test("stores no personal detail", () => {
  const store = memoryStore();
  orderKeyFor(ORDER, store);
  const kept = [...store.values.values()].join();
  assert.ok(!kept.includes("Amina") && !kept.includes("98123456"));
});

test("still repeats the key when the browser blocks storage", () => {
  const key = orderKeyFor(ORDER, blockedStore);
  assert.equal(orderKeyFor(ORDER, blockedStore), key);
  forgetOrderKey(blockedStore);
  assert.notEqual(orderKeyFor(ORDER, blockedStore), key);
});
