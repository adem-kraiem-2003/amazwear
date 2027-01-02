import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { loadTs } from "../../scripts/load-ts.mjs";

const { lookShare, peekShift, edgeAt, WALL_END, PEEK_MS } = await loadTs(new URL("./looks.ts", import.meta.url));
const SCREENS = [[357, 745], [768, 1024], [1440, 900], [844, 390]];

test("the colour names keep all their ink: faded, they can't be read over the picture", () => {
  const rules = readFileSync(new URL("./looks.css", import.meta.url), "utf8").split("}");
  const faded = rules.filter((rule) => rule.includes(".campaign-looks-names") && /\sopacity\s*:/.test(rule));
  assert.deepEqual(faded, []);
});

test("one swipe brings one look, and each look comes over the one before it", () => {
  const at = (position) => [1, 2, 3].map((index) => lookShare(position, index));
  assert.deepEqual(at(0), [0, 0, 0]);
  assert.deepEqual(at(1), [1, 0, 0]);
  assert.deepEqual(at(1.25), [1, 0.25, 0]);
  assert.deepEqual(at(3), [1, 1, 1]);
  assert.deepEqual(at(-0.1), [0, 0, 0]);
});

test("at rest nothing of the wall is on the screen, on either side", () => {
  for (const [width, height] of SCREENS) {
    const lean = height * Math.tan((36 * Math.PI) / 180);
    const strip = height * WALL_END.width;
    assert.ok(edgeAt(0, width, height).top - lean - strip >= width - 1);
    assert.ok(edgeAt(1, width, height).top <= 0);
  }
});

test("the edge always goes forward with the swipe", () => {
  for (const [width, height] of SCREENS) {
    let last = Infinity;
    for (let share = 0; share <= 1; share += 0.02) {
      const { top } = edgeAt(share, width, height);
      assert.ok(top < last);
      last = top;
    }
  }
});

test("the next look shows a corner of itself, then leaves", () => {
  assert.equal(peekShift(0), 0);
  assert.equal(peekShift(PEEK_MS), 0);
  assert.equal(peekShift(PEEK_MS * 3), 0);
  const most = Math.max(...Array.from({ length: 50 }, (_, i) => peekShift((i / 50) * PEEK_MS)));
  assert.ok(most > 0.1 && most < 0.5);
});

test("the picture of the wall's end has the proportions the page gives it", async () => {
  const { width, height } = await sharp(new URL(`../../public${WALL_END.src.split("?")[0]}`, import.meta.url).pathname.replace(/^\/([A-Z]:)/i, "$1")).metadata();
  assert.ok(Math.abs(width / height - WALL_END.width) < 0.001);
});
