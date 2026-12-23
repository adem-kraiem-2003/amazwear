import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

test("falls back to the local address when the build passes an empty site URL", async () => {
  process.env.NEXT_PUBLIC_SITE_URL = "";
  const { SITE_URL } = await loadTs(new URL("./site.ts", import.meta.url));
  assert.equal(SITE_URL, "http://localhost:3000");
});
