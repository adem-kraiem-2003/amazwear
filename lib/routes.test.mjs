import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { shopLinks } = await loadTs(new URL("./routes.ts", import.meta.url));

test("the menu opens the whole shop, then each category on its own page", () => {
  assert.deepEqual(shopLinks([{ id: "hoodies", name: "Hoodies" }, { id: "zip jackets", name: "Zip jackets" }]), [
    { href: "/collection", label: "Shop all" },
    { href: "/collection?category=hoodies", label: "Hoodies" },
    { href: "/collection?category=zip%20jackets", label: "Zip jackets" },
  ]);
});

test("without categories, the shop is still one touch away", () => {
  assert.deepEqual(shopLinks([]), [{ href: "/collection", label: "Shop all" }]);
});
