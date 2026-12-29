import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { lockPage, showFromStart } = await loadTs(new URL("./scroll.ts", import.meta.url));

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

test("shows a list from its first item, at once, and moves the keyboard there", () => {
  const calls = [];
  showFromStart({ scrollIntoView: (options) => calls.push(options), focus: (options) => calls.push(options) });
  assert.deepEqual(calls, [{ block: "start", behavior: "instant" }, { preventScroll: true }]);
});
