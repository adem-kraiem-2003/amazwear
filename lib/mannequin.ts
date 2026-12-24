// The mannequin file, written by scripts/mannequin/build_mannequin.py: one body plus the way it changes
// when it gets thinner, heavier or taller, and the volume of each build.

const BUILD_STEPS = 13;
const BUILD_LIMIT = 1.2;
const TALL_STEPS = 3;
const BODY_DENSITY_KG_PER_M3 = 1010;
// Heights at which the "tall" change is worth 0 and 1.
const MIDDLE_HEIGHT_CM = 176;
const TALL_SPAN_CM = 19.6;
const SHOWN_HEIGHT = { min: 140, max: 205 };
const USUAL_BMI = 22;

export type MannequinModel = {
  vertexCount: number;
  // position, normal, thin, heavy, tall, then the normal changes of those three
  scales: Float32Array;
  volumes: Float32Array;
  columns: (Int16Array | Int8Array)[];
  shade: Int8Array;
  triangles: Uint16Array;
};

export type Build = { thin: number; heavy: number; tall: number; heightCm: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function readMannequin(buffer: ArrayBuffer): MannequinModel {
  const [vertexCount, indexCount] = new Uint32Array(buffer, 0, 2);
  const scales = new Float32Array(buffer, 8, 8);
  const volumes = new Float32Array(buffer, 40, BUILD_STEPS * TALL_STEPS);
  const bytes = new Uint8Array(buffer);
  let at = 40 + volumes.byteLength;

  // Columns are stored one after the other, each value as the difference with the one before.
  const words = <T extends Int16Array | Uint16Array>(out: T, width: number): T => {
    const total = out.length;
    const rows = total / width;
    for (let i = 0; i < total; i++) {
      const row = i % rows;
      const target = row * width + Math.floor(i / rows);
      const change = bytes[at + i] | (bytes[at + total + i] << 8);
      out[target] = (row === 0 ? 0 : out[target - width]) + change;
    }
    at += total * 2;
    return out;
  };
  const small = (width: number): Int8Array => {
    const out = new Int8Array(vertexCount * width);
    for (let i = 0; i < out.length; i++) {
      const row = i % vertexCount;
      const target = row * width + Math.floor(i / vertexCount);
      out[target] = (row === 0 ? 0 : out[target - width]) + bytes[at + i];
    }
    at += out.length;
    return out;
  };

  const columns: (Int16Array | Int8Array)[] = [
    words(new Int16Array(vertexCount * 3), 3),
    words(new Int16Array(vertexCount * 3), 3),
  ];
  for (let i = 0; i < 6; i++) columns.push(small(3));
  return { vertexCount, scales, volumes, columns, shade: small(1), triangles: words(new Uint16Array(indexCount), 1) };
}

// The build whose real volume weighs what the customer weighs, at the customer's height.
export function buildFor(volumes: ArrayLike<number>, height: number | null, weight: number | null): Build {
  const heightCm = clamp(height ?? MIDDLE_HEIGHT_CM, SHOWN_HEIGHT.min, SHOWN_HEIGHT.max);
  const metres = heightCm / 100;
  const kg = weight ?? USUAL_BMI * metres * metres;
  const tall = clamp((heightCm - MIDDLE_HEIGHT_CM) / TALL_SPAN_CM, -1, 1);

  const wanted = kg / (BODY_DENSITY_KG_PER_M3 * metres ** 3);
  const row = tall < 0 ? 0 : 1;
  const share = tall - (row - 1);
  const volumeAt = (step: number) =>
    volumes[row * BUILD_STEPS + step] * (1 - share) + volumes[(row + 1) * BUILD_STEPS + step] * share;

  let step = 0;
  while (step < BUILD_STEPS - 2 && volumeAt(step + 1) < wanted) step++;
  const low = volumeAt(step);
  const position = clamp(step + (wanted - low) / (volumeAt(step + 1) - low), 0, BUILD_STEPS - 1);
  const build = (position / (BUILD_STEPS - 1)) * 2 * BUILD_LIMIT - BUILD_LIMIT;
  return { thin: Math.max(0, -build), heavy: Math.max(0, build), tall, heightCm };
}
