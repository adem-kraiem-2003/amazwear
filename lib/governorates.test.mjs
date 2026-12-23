import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { GOVERNORATES } = await loadTs(new URL("./governorates.ts", import.meta.url));

test("offers the 24 governorates of Tunisia, each once", () => {
  assert.equal(GOVERNORATES.length, 24);
  assert.equal(new Set(GOVERNORATES).size, 24);
  assert.ok(GOVERNORATES.includes("Tunis"));
  assert.ok(GOVERNORATES.includes("Monastir"));
  assert.ok(!GOVERNORATES.includes("Alger"));
});
