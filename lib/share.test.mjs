import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { shareLink } = await loadTs(new URL("./share.ts", import.meta.url));

const TARGET = { title: "Hoodie", url: "https://shop.example/product/hoodie" };
const refuse = async () => { throw new Error("refused"); };
const dismiss = async () => { throw Object.assign(new Error("dismissed"), { name: "AbortError" }); };
const neverCopy = () => { throw new Error("must not copy"); };

test("opens the share sheet of the phone when there is one", async () => {
  const sent = [];
  const outcome = await shareLink(TARGET, { share: async (data) => void sent.push(data), legacyCopy: neverCopy });
  assert.equal(outcome, "shared");
  assert.deepEqual(sent, [TARGET]);
});

test("copies nothing when the shopper closes the share sheet", async () => {
  assert.equal(await shareLink(TARGET, { share: dismiss, copy: neverCopy, legacyCopy: neverCopy }), "cancelled");
});

test("copies the link when there is no share sheet or it fails", async () => {
  const copied = [];
  const copy = async (text) => void copied.push(text);
  assert.equal(await shareLink(TARGET, { copy, legacyCopy: neverCopy }), "copied");
  assert.equal(await shareLink(TARGET, { share: refuse, copy, legacyCopy: neverCopy }), "copied");
  assert.deepEqual(copied, [TARGET.url, TARGET.url]);
});

test("falls back to the older copy on a page without clipboard access", async () => {
  assert.equal(await shareLink(TARGET, { legacyCopy: () => true }), "copied");
  assert.equal(await shareLink(TARGET, { copy: refuse, legacyCopy: () => true }), "copied");
});

test("says so when the link could not be copied", async () => {
  assert.equal(await shareLink(TARGET, { legacyCopy: () => false }), "failed");
});
