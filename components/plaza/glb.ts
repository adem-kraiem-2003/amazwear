// Reads the few parts of a .glb file that the plaza needs: named meshes, positions, normals and triangles.

type Accessor = { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string };

type Document = {
  accessors: Accessor[];
  bufferViews: { byteOffset?: number }[];
  meshes: { name: string; primitives: { attributes: Record<string, number>; indices: number }[] }[];
};

export type Mesh = { name: string; positions: Float32Array; normals: Float32Array; triangles: Uint16Array };

const HEADER_BYTES = 12;
const CHUNK_HEADER_BYTES = 8;
const FLOAT = 5126;
const UNSIGNED_SHORT = 5123;

// glTF puts height on Y and south on Z; the plaza has north on Y and height on Z.
function northUp(values: Float32Array): Float32Array {
  const turned = new Float32Array(values.length);
  for (let i = 0; i < values.length; i += 3) turned.set([values[i], -values[i + 2], values[i + 1]], i);
  return turned;
}

export function readGlb(file: ArrayBuffer): Mesh[] {
  const jsonBytes = new DataView(file).getUint32(HEADER_BYTES, true);
  const jsonStart = HEADER_BYTES + CHUNK_HEADER_BYTES;
  const json: Document = JSON.parse(new TextDecoder().decode(new Uint8Array(file, jsonStart, jsonBytes)));
  const dataStart = jsonStart + jsonBytes + CHUNK_HEADER_BYTES;

  const read = (index: number, componentType: number) => {
    const accessor = json.accessors[index];
    if (accessor.componentType !== componentType) throw new Error("Unexpected number format in the plaza file");
    const start = dataStart + (json.bufferViews[accessor.bufferView].byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    return { start, count: accessor.count };
  };
  const vectors = (index: number) => {
    const { start, count } = read(index, FLOAT);
    return northUp(new Float32Array(file.slice(start, start + count * 12)));
  };

  return json.meshes.flatMap(({ name, primitives }) =>
    primitives.map(({ attributes, indices }) => {
      const { start, count } = read(indices, UNSIGNED_SHORT);
      return {
        name,
        positions: vectors(attributes.POSITION),
        normals: vectors(attributes.NORMAL),
        triangles: new Uint16Array(file.slice(start, start + count * 2)),
      };
    }),
  );
}
