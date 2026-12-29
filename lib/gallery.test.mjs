import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../scripts/load-ts.mjs";

const { galleryPhotos, photoIndex, colorOf, openingPhoto } = await loadTs(new URL("./gallery.ts", import.meta.url));

const COLORS = [{ name: "Olive" }, { name: "Black" }, { name: "Blue" }];
const HOODIE = { images: ["cover"], colors: COLORS, colorImages: { Olive: ["o1"], Black: ["k1", "k2"], Blue: ["b1"] } };

test("shows every colour's photos in the order of the swatches", () => {
  assert.deepEqual(galleryPhotos(HOODIE).map((photo) => photo.src), ["o1", "k1", "k2", "b1"]);
});

test("shows the general photo once for the colours that have none", () => {
  const photos = galleryPhotos({ ...HOODIE, colorImages: { Black: ["k1"] } });
  assert.deepEqual(photos, [{ src: "cover", colors: ["Olive", "Blue"] }, { src: "k1", colors: ["Black"] }]);
});

test("keeps the general photos of a product without colours, and lets each be picked", () => {
  const photos = galleryPhotos({ images: ["a", "b"], colors: [] });
  assert.deepEqual(photos.map((photo) => photo.src), ["a", "b"]);
  assert.equal(photoIndex(photos, "", 1), 1);
});

test("shows the chosen colour's first photo", () => {
  assert.equal(photoIndex(galleryPhotos(HOODIE), "Blue", 0), 3);
});

test("stays on the picked photo while it is of the chosen colour", () => {
  assert.equal(photoIndex(galleryPhotos(HOODIE), "Black", 2), 2);
});

test("browsing to a photo chooses its colour, unless the colour already has it", () => {
  const photos = galleryPhotos({ ...HOODIE, colorImages: { Black: ["k1"] } });
  assert.equal(colorOf(photos[1], "Olive"), "Black");
  assert.equal(colorOf(photos[0], "Blue"), "Blue");
  assert.equal(colorOf(photos[0], "Black"), "Olive");
});

test("opens on the photo picked on the card, and on its colour", () => {
  const photos = galleryPhotos(HOODIE);
  assert.deepEqual(openingPhoto(photos, "Olive", "b1"), { index: 3, color: "Blue" });
  assert.deepEqual(openingPhoto(photos, "Black", "k2"), { index: 2, color: "Black" });
});

test("opens on the usual colour when nothing was picked, or when the picked photo is gone", () => {
  const photos = galleryPhotos(HOODIE);
  assert.deepEqual(openingPhoto(photos, "Black"), { index: 0, color: "Black" });
  assert.deepEqual(openingPhoto(photos, "Black", "deleted"), { index: 0, color: "Black" });
});
