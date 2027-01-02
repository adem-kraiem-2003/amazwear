import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTs } from "../../scripts/load-ts.mjs";

const load = (file) => loadTs(new URL(file, import.meta.url));
const [{ planView, projection, viewAt }, { readGlb }, plan, { AT_THE_DOOR, descent, rise }, { coverCrop, doorCorners }] = await Promise.all([
  load("./camera.ts"),
  load("./glb.ts"),
  load("./plan.ts"),
  load("./shots.ts"),
  load("./door.ts"),
]);

const bytes = readFileSync(new URL("../../public/media/plaza/plaza.glb", import.meta.url));
const meshes = readGlb(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
const close = (actual, expected, margin) => assert.ok(Math.abs(actual - expected) <= margin, `${actual} is not ${expected}`);
const span = (values, axis, step) => {
  const along = values.filter((_, i) => i % step === axis);
  return [Math.min(...along), Math.max(...along)];
};

function onScreen(matrix, [x, y, z]) {
  const [left, up, , depth] = [0, 1, 2, 3].map((row) => matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row]);
  return [left / depth, up / depth];
}

test("the Blender file holds the five letters, the blade and the star, in few triangles", () => {
  assert.deepEqual(meshes.map(({ name }) => name.replace("SM_Plaza_", "")).sort(), ["Blade", "O", "R", "R_Foot", "Star", "V", "Y"]);
  assert.ok(meshes.reduce((sum, { triangles }) => sum + triangles.length / 3, 0) < 1500);
  assert.ok(bytes.length < 40_000);
});

test("the walls of the Blender file stand on the lines the shadows are computed from", () => {
  const letters = meshes.filter(({ name }) => !/Star|Blade/.test(name)).flatMap(({ positions }) => [...positions]);
  const segments = [...plan.wallSegments()];
  for (const axis of [0, 1]) {
    const [low, high] = span(letters, axis, 3);
    const [drawnLow, drawnHigh] = span(segments, axis, 2);
    close(low, drawnLow, 0.15);
    close(high, drawnHigh, 0.15);
  }
  close(span(letters, 2, 3)[1], plan.WALL_HEIGHT, 0.01);
});

test("the blade rises towards the north at 36 degrees", () => {
  const blade = [...meshes.find(({ name }) => name.endsWith("Blade")).positions];
  const [, reach] = span(blade, 1, 3);
  const [, top] = span(blade, 2, 3);
  close((Math.atan2(top, reach) * 180) / Math.PI, 36, 0.01);
  close(reach, plan.RAY_REACH, 0.01);
});

test("the shadow is a clean drawing at every hour, and all its sides turn the same way", () => {
  for (let hour = 0; hour < 24; hour += 0.5) assert.match(plan.shadowPath(hour), /^(M-?[\d.]+ -?[\d.]+(L-?[\d.]+ -?[\d.]+)+Z)+$/);
  assert.notEqual(plan.shadowPath(9), plan.shadowPath(15));
  assert.equal(plan.shadowPath(9), plan.shadowPath(21));
});

test("the plan of the plaza falls exactly on the logo drawn in the page", () => {
  const ratio = 1440 / 900;
  const logoShare = 0.62;
  const shift = [0.1, 0.26];
  const [centreX, centreY] = plan.PLAN_CENTRE;
  const halfWidth = 429 * plan.METRES_PER_UNIT * 0.5;
  const matrix = projection(planView((halfWidth * 2) / logoShare, shift), ratio);
  const [left] = onScreen(matrix, [centreX - halfWidth, centreY, 0]);
  const [right, middle] = onScreen(matrix, [centreX + halfWidth, centreY, 0]);
  close(left, shift[0] - logoShare, 1e-3);
  close(right, shift[0] + logoShare, 1e-3);
  close(middle, shift[1], 1e-3);
});

test("on a short phone the blade stands higher, and nothing else moves", () => {
  const first = { ...planView(300, [0, 0.2]), at: 0 };
  const [tall, short] = [844, 640].map((height) => descent("mobile", first, { width: 375, height }));
  const moved = tall.flatMap((shot, i) => (shot.shift[1] === short[i].shift[1] ? [] : [shot.at]));
  assert.deepEqual(moved, [0.18, 0.34, 0.52, 0.72]);
  assert.ok(short[3].shift[1] > tall[3].shift[1] + 0.1);
  const [low, high] = [600, 900].map((height) => descent("desktop", first, { width: 1280, height }).slice(0, -1));
  assert.deepEqual(low, high);
});

const SCREENS = { mobile: [[390, 844], [360, 640], [844, 390], [820, 1180]], desktop: [[1440, 900], [1024, 1366], [2560, 1080]] };

/** Where the picture of the door lies on the screen: the box of its four corners on the wall. */
function doorOnScreen(view, size) {
  const matrix = projection(view, size.width / size.height);
  return doorCorners(size).map((corner) => {
    const [x, y] = onScreen(matrix, corner);
    return [((x + 1) / 2) * size.width, ((1 - y) / 2) * size.height];
  });
}

test("the picture in the door grows until the camera stands in front of it", () => {
  for (const [format, screens] of Object.entries(SCREENS)) {
    for (const [width, height] of screens) {
      const size = { width, height };
      const shots = descent(format, { ...planView(300, [0, 0.2]), at: 0 }, size);
      const [left, right] = doorOnScreen(viewAt(shots, 0.62), size);
      const share = (right[0] - left[0]) / width;
      assert.ok(share > 0.08 && share < 0.5, `${width} x ${height}: ${share}`);
    }
  }
});

test("the door is cut in the blade: its corners stay under the slope", () => {
  for (const [width, height] of Object.values(SCREENS).flat()) {
    const door = descent("desktop", { ...planView(300, [0, 0.2]), at: 0 }, { width, height }).at(-1);
    const nearest = door.target[1] - door.span / 2;
    assert.ok(nearest > 0 && door.target[2] * 2 < nearest * plan.BLADE_SLOPE, `${width} x ${height}`);
  }
});

const channels = ({ target, azimuth, elevation, lens, span, shift }) => [...target, azimuth, elevation, Math.log(lens), Math.log(span), ...shift];
const PHONES_AND_COMPUTERS = [["mobile", 390, 844], ["mobile", 375, 640], ["mobile", 430, 932], ["desktop", 1440, 900], ["desktop", 1024, 768], ["desktop", 1920, 1080]];
const descentOn = (format, width, height) => descent(format, { ...planView(300, [0, 0.45]), at: 0 }, { width, height });

test("the camera goes through its shots at one speed, and stops only where it rests", () => {
  for (const [format, width, height] of PHONES_AND_COMPUTERS) {
    const shots = descentOn(format, width, height);
    assert.equal(shots.filter(({ rest }) => rest).length, 2, "the blade, then the way to the door");
    for (const shot of shots.slice(1, -1)) {
      const step = 1e-5;
      const [before, on, after] = [-step, 0, step].map((offset) => channels(viewAt(shots, shot.at + offset)));
      const into = on.map((value, i) => (value - before[i]) / step);
      const out = after.map((value, i) => (value - on[i]) / step);
      into.forEach((speed, i) => close(out[i], speed, 0.01));
      const moving = Math.hypot(into[3] / 57, into[4] / 57, into[6]);
      if (shot.rest) assert.ok(moving < 1e-3, `${format} ${width}: still moving at ${shot.at}`);
      else assert.ok(moving > 0.5, `${format} ${width}: stops at ${shot.at}`);
    }
  }
});

test("between two shots nothing goes too far or comes back", () => {
  for (const [format, width, height] of PHONES_AND_COMPUTERS) {
    const shots = descentOn(format, width, height);
    shots.slice(1).forEach((to, n) => {
      const from = shots[n];
      const [start, end] = [channels(from), channels(to)];
      let last = start;
      for (let step = 1; step <= 100; step++) {
        const now = channels(viewAt(shots, from.at + ((to.at - from.at) * step) / 100));
        now.forEach((value, i) => assert.ok((value - last[i]) * Math.sign(end[i] - start[i]) >= -1e-9 && Math.abs(value - start[i]) <= Math.abs(end[i] - start[i]) + 1e-9, `${format} ${width}: channel ${i} after ${from.at}`));
        last = now;
      }
    });
  }
});

test("from the plan to the blade, the camera never turns back on anything", () => {
  for (const [format, width, height] of PHONES_AND_COMPUTERS) {
    const shots = descentOn(format, width, height);
    const blade = shots.findIndex(({ rest }) => rest);
    const way = shots.slice(0, blade + 1).map(channels);
    way[0].forEach((_, i) => {
      const steps = way.slice(1).map((values, n) => Math.sign(Math.round((values[i] - way[n][i]) * 1e6))).filter(Boolean);
      assert.equal(new Set(steps).size <= 1, true, `${format} ${width} x ${height}: channel ${i} goes ${steps}`);
    });
  }
});

test("the camera starts and ends on its shots, without a jump on the way", () => {
  const first = { ...planView(300, [0, 0.2]), at: 0 };
  for (const format of ["mobile", "desktop"]) {
    const shots = descent(format, first, { width: 390, height: 844 });
    assert.deepEqual({ ...viewAt(shots, 0), at: 0 }, first);
    assert.equal(viewAt(shots, 1).span, shots.at(-1).span);
    assert.equal(viewAt(rise(format, { ...first, at: 1 }), 1).span, 300);
    let before = viewAt(shots, 0);
    for (let progress = 0.002; progress <= 1; progress += 0.002) {
      const view = viewAt(shots, progress);
      assert.ok(Math.abs(view.azimuth - before.azimuth) < 3 && Math.abs(view.elevation - before.elevation) < 3);
      assert.ok(view.span / before.span > 0.8 && view.span / before.span < 1.25);
      before = view;
    }
  }
});

test("in front of the door, the picture on the wall covers the stage: the page's own copy takes over unseen", () => {
  for (const [format, width, height] of PHONES_AND_COMPUTERS) {
    const size = { width, height };
    for (const progress of [AT_THE_DOOR, 1]) {
      const seen = doorOnScreen(viewAt(descentOn(format, width, height), progress), size);
      // Foot first, then round, so that the face of the picture is the one towards us.
      [[0, height], [width, height], [width, 0], [0, 0]].forEach(([x, y], corner) => {
        close(seen[corner][0], x, 1);
        close(seen[corner][1], y, 1);
      });
    }
  }
});

test("the picture on the wall is cut as the page cuts it: it covers the box, at the same place", () => {
  assert.deepEqual(coverCrop({ width: 900, height: 1600 }, { width: 450, height: 800 }, [0.5, 0.08]), [0, 0, 1, 1]);
  // A wider box loses height, mostly at the foot; a taller one loses the sides equally.
  assert.deepEqual(coverCrop({ width: 1000, height: 1000 }, { width: 500, height: 250 }, [0.5, 0.08]), [0, 0.04, 1, 0.5]);
  assert.deepEqual(coverCrop({ width: 1000, height: 1000 }, { width: 250, height: 500 }, [0.5, 0.08]), [0.25, 0, 0.5, 1]);
});
