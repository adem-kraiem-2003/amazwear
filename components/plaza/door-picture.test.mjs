import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { doorPicture } = await loadTs(new URL("./door-picture.ts", import.meta.url));

afterEach(() => delete globalThis.window);

// A door with its still decoded and its clip ready, never played.
function door() {
  const video = { readyState: 4, currentTime: 0, paused: true, seeking: false, currentSrc: "clip.mp4" };
  const image = { complete: true, naturalWidth: 828, currentSrc: "still.webp" };
  const element = { querySelector: (selector) => ({ video, img: image })[selector] ?? null };
  return { element, video };
}

test("before the visitor moves, the wall takes the still and the clip is left alone", () => {
  globalThis.window = { scrollY: 0 };
  const { element, video } = door();
  assert.equal(doorPicture(element).key, "still.webp");
  assert.equal(video.currentTime, 0);
});

test("once the page is scrolled, the wall takes the first frame of the clip", () => {
  globalThis.window = { scrollY: 40 };
  const { element, video } = door();
  const picture = doorPicture(element);
  assert.ok(video.currentTime > 0);
  assert.match(picture.key, /^clip\.mp4@/);
  assert.equal(picture.source, video);
});
