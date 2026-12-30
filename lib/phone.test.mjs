import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { normalizeTunisianPhone, formatPhone, typedPhone } = await loadTs(new URL("./phone.ts", import.meta.url));

// The same cases are checked by the order API (django_ecomerce/api/test_phone.py).
const ACCEPTED = [
  ["98 123 456", "+21698123456"],
  ["98123456", "+21698123456"],
  ["+216 98 123 456", "+21698123456"],
  ["00216 98 123 456", "+21698123456"],
  ["216 98 123 456", "+21698123456"],
  ["(+216) 98-123.456", "+21698123456"],
  ["\u202A+216 98 123 456\u202C", "+21698123456"],
  ["20 000 000", "+21620000000"],
  ["71 234 567", "+21671234567"],
  ["21 612 345", "+21621612345"],
];

const REJECTED = [
  "",
  "12",
  "abc1",
  "zz",
  "12 345 678",
  "9812345",
  "981234567",
  "+216 98 123 45",
  "+33 6 12 34 56 78",
  "+98 123 456",
  "98 123 456 abc",
  "\u0669\u0668\u0661\u0662\u0663\u0664\u0665\u0666",
];

test("stores every accepted way of writing a Tunisian number in one format", () => {
  for (const [typed, stored] of ACCEPTED) assert.equal(normalizeTunisianPhone(typed), stored, JSON.stringify(typed));
});

test("refuses numbers nobody can be called back on", () => {
  for (const typed of REJECTED) assert.equal(normalizeTunisianPhone(typed), null, JSON.stringify(typed));
});

test("shows a stored number in readable groups, never cut at the end of a line", () => {
  assert.equal(formatPhone("+21698123456"), "+216\u00a098\u00a0123\u00a0456");
  assert.equal(formatPhone("98123456"), "98123456");
});

test("keeps the phone field to the 8 local digits", () => {
  assert.equal(typedPhone("9", ""), "9");
  assert.equal(typedPhone("98 123-456", ""), "98123456");
  assert.equal(typedPhone("98abc", "98"), "98");
  assert.equal(typedPhone("981234567", "98123456"), "98123456");
  assert.equal(typedPhone("21612345", "2161234"), "21612345");
});

test("drops the country code from a pasted or autofilled number", () => {
  assert.equal(typedPhone("+216 98 123 456", ""), "98123456");
  assert.equal(typedPhone("0021698123456", ""), "98123456");
});

test("refuses a longer number instead of cutting it into another one", () => {
  assert.equal(typedPhone("+33 6 12 34 56 78", ""), "");
});
