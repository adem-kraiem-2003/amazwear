import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { loadTs } from "../scripts/load-ts.mjs";

const { readMannequin, buildFor } = await loadTs(new URL("./mannequin.ts", import.meta.url));
const file = gunzipSync(await readFile(new URL("../public/media/size-check/mannequin.bin", import.meta.url)));
const model = readMannequin(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));

function weightOf(model, { thin, heavy, tall, heightCm }) {
  const [base, , slim, wide, long] = model.columns;
  const [s, , a, b, c] = model.scales;
  const point = (i, k) =>
    (base[i * 3 + k] / 32767) * s +
    ((slim[i * 3 + k] * a * thin + wide[i * 3 + k] * b * heavy + long[i * 3 + k] * c * tall) / 127);
  let volume = 0;
  for (let t = 0; t < model.triangles.length; t += 3) {
    const [p, q, r] = [0, 1, 2].map((n) => [0, 1, 2].map((k) => point(model.triangles[t + n], k)));
    volume += p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
  }
  return (volume / 6) * 1010 * (heightCm / 100) ** 3;
}

test("stands on the floor and is one unit tall", () => {
  const heights = Array.from({ length: model.vertexCount }, (_, i) => (model.columns[0][i * 3 + 1] / 32767) * model.scales[0]);
  assert.ok(Math.abs(Math.min(...heights)) < 0.001);
  assert.ok(Math.abs(Math.max(...heights) - 1) < 0.001);
  assert.ok(model.triangles.every((index) => index < model.vertexCount));
});

test("really weighs what the customer typed", () => {
  for (const [height, weight] of [[160, 50], [170, 70], [178, 76], [190, 105], [165, 90]]) {
    const shown = weightOf(model, buildFor(model.volumes, height, weight));
    assert.ok(Math.abs(shown - weight) < weight * 0.02, `${height} cm, ${weight} kg shows ${shown.toFixed(1)} kg`);
  }
});

test("shows a usual build until both numbers are known", () => {
  const start = buildFor(model.volumes, null, null);
  assert.ok(start.heavy < 0.35 && start.thin === 0);
  assert.equal(buildFor(model.volumes, 190, null).heightCm, 190);
});

test("stays a believable body at the ends of the fields", () => {
  for (const [height, weight] of [[230, 30], [100, 200]]) {
    const { thin, heavy, tall } = buildFor(model.volumes, height, weight);
    assert.ok(thin <= 1.2 && heavy <= 1.2 && Math.abs(tall) <= 1);
  }
});
