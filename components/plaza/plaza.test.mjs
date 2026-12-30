import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTs } from "../../scripts/load-ts.mjs";

const load = (file) => loadTs(new URL(file, import.meta.url));
const [{ planView, projection, viewAt }, { readGlb }, plan, { AT_THE_DOOR, descent, rise }, { doorTransform }] = await Promise.all([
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
  assert.deepEqual(moved, [0.615, 0.7]);
  assert.ok(short[4].shift[1] > tall[4].shift[1] + 0.1);
  const [low, high] = [600, 900].map((height) => descent("desktop", first, { width: 1280, height }).slice(0, -1));
  assert.deepEqual(low, high);
});

const SCREENS = { mobile: [[390, 844], [360, 640], [844, 390], [820, 1180]], desktop: [[1440, 900], [1024, 1366], [2560, 1080]] };

test("the picture in the door grows until it fills the screen exactly, and stays there", () => {
  for (const [format, screens] of Object.entries(SCREENS)) {
    for (const [width, height] of screens) {
      const size = { width, height };
      const shots = descent(format, { ...planView(300, [0, 0.2]), at: 0 }, size);
      const doorAt = (progress) => doorTransform(viewAt(shots, progress), size).match(/-?[\d.]+/g).map(Number);
      const [far, near] = [0.62, AT_THE_DOOR].map((progress) => doorAt(progress)[2]);
      assert.ok(far > 0.08 && far < 0.5, `${width} x ${height}: ${far}`);
      close(near, 1, 1e-3);
      for (const progress of [AT_THE_DOOR, 1]) [0, 0, 1, 1].forEach((expected, i) => close(doorAt(progress)[i], expected, i < 2 ? 0.5 : 1e-3));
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
