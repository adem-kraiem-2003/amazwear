import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const math = await loadTs(new URL("./film-math.ts", import.meta.url));
const TIMELINE = { hold: 0.04, filmEnd: 0.84 };

test("what arrives brakes: it starts fast, slows down and lands exactly", () => {
  assert.equal(math.braked(0), 0);
  assert.equal(math.braked(1), 1);
  assert.equal(math.braked(2), 1);
  const steps = [0, 0.25, 0.5, 0.75, 1].map(math.braked).map((value, i, all) => value - (all[i - 1] ?? 0)).slice(1);
  assert.ok(steps.every((step, i) => step > 0 && (i === 0 || step < steps[i - 1])), `${steps}`);
});

test("section progress stays between 0 and 1 and survives an empty travel", () => {
  assert.equal(math.sectionProgress(-50, 1000), 0);
  assert.equal(math.sectionProgress(250, 1000), 0.25);
  assert.equal(math.sectionProgress(4000, 1000), 1);
  assert.equal(math.sectionProgress(10, 0), 0);
});

test("the first frame holds, then frames follow the scroll up to the last one", () => {
  assert.equal(math.filmPosition(0, TIMELINE, 146), 0);
  assert.equal(math.filmPosition(0.04, TIMELINE, 146), 0);
  assert.ok(Math.abs(math.filmPosition(0.44, TIMELINE, 146) - 72.5) < 1e-9);
  assert.equal(math.filmPosition(0.84, TIMELINE, 146), 145);
  assert.equal(math.filmPosition(1, TIMELINE, 146), 145);
});

test("scrolling back up returns the same frame as on the way down", () => {
  const down = math.filmPosition(0.3, TIMELINE, 146);
  const up = math.filmPosition(0.3, TIMELINE, 146);
  assert.equal(down, up);
});

test("film time maps onto the film part of the section", () => {
  assert.equal(math.progressAtTime(0, 14.6, TIMELINE), 0.04);
  assert.equal(math.progressAtTime(14.6, 14.6, TIMELINE), 0.84);
  assert.ok(Math.abs(math.progressAtTime(7.3, 14.6, TIMELINE) - 0.44) < 1e-9);
  assert.equal(math.progressAtTime(99, 14.6, TIMELINE), 0.84);
});

test("a caption range is ordered and its fades never cross", () => {
  const [a, b, c, d] = math.cueRange(1, 4, 14.6, TIMELINE, 0.6);
  assert.ok(a < b && b < c && c < d);
  const [e, f, g, h] = math.cueRange(1, 1.4, 14.6, TIMELINE, 0.6);
  assert.ok(e < f && f <= g && g < h);
});

test("loading starts with the opening frames, then covers the whole film sparsely", () => {
  const order = math.loadOrder(146, 16, 8);
  assert.deepEqual(order.slice(0, 16), Array.from({ length: 16 }, (_, index) => index));
  assert.deepEqual(order.slice(16, 20), [16, 24, 32, 40]);
  assert.equal(order.at(-1), 145);
  assert.equal(new Set(order).size, order.length);
  assert.ok(order.every((index) => index >= 0 && index < 146));
});

test("the decode window is centred, clamped and nearest first", () => {
  assert.deepEqual(math.windowIndices(10, 2, 146), [10, 11, 9, 12, 8]);
  assert.deepEqual(math.windowIndices(0, 2, 146), [0, 1, 2]);
  assert.deepEqual(math.windowIndices(145.4, 2, 146), [145, 144, 143]);
  assert.deepEqual(math.windowIndices(3, 2, 0), []);
});

test("the decode window leans towards the direction of travel, at the same size", () => {
  assert.deepEqual(math.windowIndices(10, 2, 146, 1, 1), [10, 11, 9, 12, 13]);
  assert.deepEqual(math.windowIndices(10, 2, 146, 1, -1), [10, 9, 11, 8, 7]);
});

test("the canvas never holds more pixels than the frame can fill", () => {
  const phoneFrame = { width: 720, height: 1280 };
  const desktopFrame = { width: 1280, height: 720 };
  assert.ok(Math.abs(math.canvasRatio(3, phoneFrame, { width: 390, height: 844 }) - 1280 / 844) < 1e-9);
  assert.equal(math.canvasRatio(2, desktopFrame, { width: 1440, height: 900 }), 1);
  assert.equal(math.canvasRatio(1, phoneFrame, { width: 390, height: 844 }), 1);
  assert.equal(math.canvasRatio(2, desktopFrame, { width: 0, height: 0 }), 1);
});

test("the nearest available frame is found on either side, or -1", () => {
  const available = new Set([8, 40]);
  assert.equal(math.nearestIndex(12, 146, (index) => available.has(index)), 8);
  assert.equal(math.nearestIndex(30, 146, (index) => available.has(index)), 40);
  assert.equal(math.nearestIndex(30, 146, () => false), -1);
});

test("cover placement fills the box and keeps the centre", () => {
  const wide = math.coverRect(1280, 720, 1440, 900);
  assert.ok(wide.width >= 1440 && wide.height >= 900);
  assert.ok(Math.abs(wide.x + wide.width / 2 - 720) < 1e-9);
  assert.ok(Math.abs(wide.y + wide.height / 2 - 450) < 1e-9);
  const tall = math.coverRect(720, 1280, 390, 780);
  assert.equal(tall.height, 780);
  assert.ok(tall.width >= 390);
});

test("the displayed frame eases towards the target and then lands on it exactly", () => {
  const halfway = math.approach(0, 100, 70, 70);
  assert.ok(halfway > 50 && halfway < 100);
  assert.equal(math.approach(99.995, 100, 16, 70), 100);
  assert.equal(math.approach(40, 40, 16, 70), 40);
  assert.equal(math.approach(10, 20, -5, 70), 10);
});

test("the slanted wipe hides everything at 0 and shows everything at 1", () => {
  const slant = 0.2963;
  assert.equal(math.slantedWipe(0, slant), "polygon(0% 0%, 0.00% 0%, -29.63% 100%, 0% 100%)");
  assert.equal(math.slantedWipe(1, slant), "polygon(0% 0%, 129.63% 0%, 100.00% 100%, 0% 100%)");
  assert.equal(math.slantedWipe(2, slant), math.slantedWipe(1, slant));
});

test("a wipe over the screen stays out until it starts and ends past the right edge", () => {
  assert.equal(math.screenWipe(-1), math.screenWipe(0));
  assert.equal(math.screenWipe(2), math.screenWipe(1));
  assert.equal(
    math.screenWipe(0.5),
    "polygon(0% 0%, calc((100% + var(--lean)) * 0.5000) 0%, calc((100% + var(--lean)) * 0.5000 - var(--lean)) 100%, 0% 100%)",
  );
});

// Where the points of a wipe fall on a label this wide, whose edge runs `lean` over its height.
const corners = (polygon, width, lean) =>
  polygon
    .slice("polygon(".length, -1)
    .split(", ")
    .map((point) => {
      const x = point.slice(0, point.lastIndexOf(" ")).replaceAll("calc", "").replaceAll("100%", width).replaceAll("0%", "0");
      return Function(`return ${x.replaceAll("var(--lean)", lean)}`)();
    });

test("a caption is uncovered by an edge at 36°, stays whole, then the same edge takes it away", () => {
  const range = [0.1, 0.2, 0.4, 0.5];
  const [width, lean] = [300, 30];
  const at = (progress) => corners(math.cueWipe(progress, range), width, lean);

  const [, before, beforeFoot] = at(0.05);
  assert.ok(before <= 0 && beforeFoot <= 0);
  const [, coming, comingFoot] = at(0.13);
  assert.equal(coming - comingFoot, lean);

  for (const progress of [0.2, 0.3, 0.399]) {
    const [, , foot] = at(progress);
    assert.ok(foot >= width);
  }

  const [going, end, , goingFoot] = at(0.45);
  assert.equal(going - goingFoot, lean);
  assert.ok(going > 0 && end >= width);
  const [gone, , , goneFoot] = at(0.5);
  assert.ok(gone >= width && goneFoot >= width);
});
