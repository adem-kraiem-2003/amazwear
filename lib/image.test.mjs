import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { cardBackdrop, imageSource, loadPhoto } = await loadTs(new URL("./image.ts", import.meta.url));

const supabase = "https://project.supabase.co/storage/v1/object/public/products-images/produits/a.jpg";
const imagekit = "https://ik.imagekit.io/x/a.jpg";
const resized = (width) => `/_next/image?url=${encodeURIComponent(supabase)}&w=${width}&q=75`;

// The lists Next accepts by default: any other width is answered with an error.
const NEXT_WIDTHS = [32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];

test("resizes a Supabase photo for product cards", () => {
  assert.deepEqual(imageSource(supabase, "card"), { src: resized(640) });
});

test("never sends the original Supabase photo to the gallery or to a thumbnail", () => {
  for (const size of ["gallery", "thumbnail"]) {
    const { src, srcSet } = imageSource(supabase, size);
    for (const url of [src, ...srcSet.split(", ")]) assert.ok(url.startsWith("/_next/image?"), `${size}: ${url}`);
  }
});

test("lets the browser pick the gallery photo that fits its screen", () => {
  const { src, srcSet, sizes } = imageSource(supabase, "gallery");
  assert.equal(src, resized(1920));
  assert.equal(srcSet, `${resized(640)} 640w, ${resized(828)} 828w, ${resized(1200)} 1200w, ${resized(1920)} 1920w`);
  assert.match(sizes, /400px$/);
});

test("only asks Next for widths it accepts", () => {
  for (const size of ["thumbnail", "card", "gallery"]) {
    const { src, srcSet = "" } = imageSource(supabase, size);
    const widths = [...`${src} ${srcSet}`.matchAll(/&w=(\d+)/g)].map(([, width]) => Number(width));
    assert.ok(widths.length > 0);
    for (const width of widths) assert.ok(NEXT_WIDTHS.includes(width), `${size}: ${width}`);
  }
});

test("keeps resizing ImageKit photos through their URL", () => {
  assert.deepEqual(imageSource(imagekit, "card"), { src: `${imagekit}?tr=w-640,q-80,f-auto` });
  assert.equal(imageSource(`${imagekit}?v=2`, "gallery").src, `${imagekit}?v=2&tr=w-1920,q-80,f-auto`);
});

test("leaves other hosts and invalid addresses untouched", () => {
  for (const src of ["https://evil.example/supabase.co/a.jpg", "/test-products/a.jpg", "not a url"]) {
    assert.deepEqual(imageSource(src, "gallery"), { src });
  }
});

test("starts loading the file the gallery will ask for, never the largest one first", () => {
  const asked = [];
  globalThis.Image = class {
    set sizes(value) { asked.push(["sizes", value]); }
    set srcset(value) { asked.push(["srcset", value]); }
    set src(value) { asked.push(["src", value]); }
  };
  loadPhoto(supabase);
  loadPhoto(undefined);
  const { src, srcSet, sizes } = imageSource(supabase, "gallery");
  assert.deepEqual(asked, [["sizes", sizes], ["srcset", srcSet], ["src", src]]);
});

test("fills a frame with the file the card already loaded", () => {
  const photo = "https://project.supabase.co/storage/v1/object/public/products/olive.jpg";
  assert.equal(cardBackdrop(photo).backgroundImage, `url("${imageSource(photo, "card").src}")`);
  assert.match(cardBackdrop(photo).backgroundImage, /w=640/);
});
