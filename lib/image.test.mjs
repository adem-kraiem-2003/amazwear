import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { imageUrl } = await loadTs(new URL("./image.ts", import.meta.url));

const supabase = "https://project.supabase.co/storage/v1/object/public/products-images/produits/a.jpg";

test("resizes a Supabase photo for product cards", () => {
  assert.equal(imageUrl(supabase, "card"), `/_next/image?url=${encodeURIComponent(supabase)}&w=640&q=75`);
});

test("leaves Supabase photos untouched outside cards", () => {
  assert.equal(imageUrl(supabase, "gallery"), supabase);
});

test("keeps resizing ImageKit photos through their URL", () => {
  assert.equal(imageUrl("https://ik.imagekit.io/x/a.jpg", "card"), "https://ik.imagekit.io/x/a.jpg?tr=w-640,q-80,f-auto");
});

test("leaves other hosts and invalid addresses untouched", () => {
  assert.equal(imageUrl("https://evil.example/supabase.co/a.jpg", "card"), "https://evil.example/supabase.co/a.jpg");
  assert.equal(imageUrl("not a url", "card"), "not a url");
});
