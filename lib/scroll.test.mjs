import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { glideTo, lockPage, scrollToTop, showFromStart } = await loadTs(new URL("./scroll.ts", import.meta.url));

let root;
beforeEach(() => {
  root = { dataset: {} };
  globalThis.document = { documentElement: root };
});

test("holds the page still until it is released", () => {
  const release = lockPage();
  assert.deepEqual(root.dataset, { locked: "" });
  release();
  assert.deepEqual(root.dataset, {});
});

test("keeps the page still until the last of two dialogs is closed", () => {
  const releaseFirst = lockPage();
  const releaseSecond = lockPage();
  releaseFirst();
  assert.deepEqual(root.dataset, { locked: "" });
  releaseSecond();
  assert.deepEqual(root.dataset, {});
});

test("glides on demand, and jumps for those who turned motion off", () => {
  const calls = [];
  const target = { scrollIntoView: (options) => calls.push(options) };
  for (const matches of [false, true]) {
    globalThis.window = { matchMedia: () => ({ matches }), scrollTo: (options) => calls.push(options) };
    glideTo(target, "center");
    scrollToTop();
  }
  glideTo(null, "center");
  assert.deepEqual(calls, [
    { block: "center", behavior: "smooth" },
    { top: 0, behavior: "smooth" },
    { block: "center", behavior: "instant" },
    { top: 0, behavior: "instant" },
  ]);
});

test("shows a list from its first item, at once, and moves the keyboard there", () => {
  const calls = [];
  showFromStart({ scrollIntoView: (options) => calls.push(options), focus: (options) => calls.push(options) });
  assert.deepEqual(calls, [{ block: "start", behavior: "instant" }, { preventScroll: true }]);
});
