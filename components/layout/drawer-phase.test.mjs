import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { drawerPhase } = await loadTs(new URL("./drawer-phase.ts", import.meta.url));

test("a drawer that is asked for starts from its closed position", () => {
  assert.equal(drawerPhase("closed", true), "entering");
});

test("a drawer that is on its way or open stays so while it is asked for", () => {
  assert.equal(drawerPhase("entering", true), "entering");
  assert.equal(drawerPhase("open", true), "open");
});

test("a drawer leaves as soon as it is closed, even before it was fully open", () => {
  assert.equal(drawerPhase("open", false), "leaving");
  assert.equal(drawerPhase("entering", false), "leaving");
});

test("a drawer reopened on its way out turns back from where it is", () => {
  assert.equal(drawerPhase("leaving", true), "open");
});

test("a closed drawer stays closed", () => {
  assert.equal(drawerPhase("closed", false), "closed");
  assert.equal(drawerPhase("leaving", false), "leaving");
});
