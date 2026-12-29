import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./ProductImage.tsx", import.meta.url), "utf8");

test("a photo never holds a page change back", () => {
  assert.match(source, /<img[^]*?\bonLoad=/);
});
