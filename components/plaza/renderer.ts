import type { Direction } from "../../lib/sun";
import { projection, type View } from "./camera";
import type { Mesh } from "./glb";
import { wallSegments } from "./plan";
import { FIELD, FIELD_VERTEX, FRAGMENT, VERTEX, fieldFragment } from "./shaders";

const GROUND = 620;
// Position, normal, and whether it is the star.
const NUMBERS_PER_POINT = 7;

export type Negative = { edge: number; before: number; after: number };

export type PlazaRenderer = {
  draw: (view: View, sun: Direction, negative: Negative) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const POLL_MS = 16;

/** Compiled away from the page: asking for the result too early would freeze it until the graphics card is done. */
async function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): Promise<WebGLProgram | null> {
  const inBackground = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  while (inBackground && !gl.isContextLost() && !gl.getProgramParameter(program, inBackground.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Draws once, on the graphics card, how far every point of the ground is from a wall. */
async function storeDistances(gl: WebGL2RenderingContext): Promise<boolean> {
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
  const walls = wallSegments();
  const program = await compile(gl, FIELD_VERTEX, fieldFragment(walls.length / 4));
  if (!program) return false;

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, FIELD.columns, FIELD.rows);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const size of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, size, gl.LINEAR);

  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
  const isReady = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (isReady) {
    gl.viewport(0, 0, FIELD.columns, FIELD.rows);
    gl.useProgram(program);
    gl.uniform4fv(gl.getUniformLocation(program, "walls"), walls);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.deleteProgram(program);
  return isReady;
}

function gather(meshes: readonly Mesh[]) {
  const ground: Mesh = {
    name: "ground",
    positions: new Float32Array([-GROUND, -GROUND, 0, GROUND, -GROUND, 0, GROUND, GROUND, 0, -GROUND, GROUND, 0]),
    normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
    triangles: new Uint16Array([0, 1, 2, 0, 2, 3]),
  };
  const points: number[] = [];
  const triangles: number[] = [];
  for (const { name, positions, normals, triangles: own } of [ground, ...meshes]) {
    const first = points.length / NUMBERS_PER_POINT;
    const ink = name.endsWith("Star") ? 1 : 0;
    for (let i = 0; i < positions.length; i += 3) {
      points.push(positions[i], positions[i + 1], positions[i + 2], normals[i], normals[i + 1], normals[i + 2], ink);
    }
    for (const corner of own) triangles.push(first + corner);
  }
  return { points: new Float32Array(points), triangles: new Uint16Array(triangles) };
}

/** null when the browser can't draw the plaza: the page then keeps its still drawing. */
export async function createPlazaRenderer(canvas: HTMLCanvasElement, meshes: readonly Mesh[]): Promise<PlazaRenderer | null> {
  // Without a real graphics card the scene would be computed by the processor and slow the whole page down.
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!gl || !(await storeDistances(gl))) return null;
  const program = await compile(gl, VERTEX, FRAGMENT);
  if (!program) return null;

  const { points, triangles } = gather(meshes);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  for (const [place, width, offset] of [[0, 3, 0], [1, 3, 3], [2, 1, 6]] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, gl.FLOAT, false, NUMBERS_PER_POINT * 4, offset * 4);
  }

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  const at = {
    camera: gl.getUniformLocation(program, "camera"),
    sun: gl.getUniformLocation(program, "sun"),
    negative: gl.getUniformLocation(program, "negative"),
  };
  const SKY = 0.925;

  return {
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      Object.assign(canvas, { width, height });
      gl.viewport(0, 0, width, height);
    },
    draw(view, sun, { edge, before, after }) {
      const { width, height } = canvas;
      // The slanted line between the two sides of a change starts and ends outside the picture.
      const overhang = height * Math.tan((36 * Math.PI) / 180);
      const sky = after ? 1 - SKY : SKY;
      gl.clearColor(sky, sky, sky, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(at.camera, false, projection(view, width / height));
      gl.uniform3f(at.sun, sun[0], sun[1], sun[2]);
      gl.uniform3f(at.negative, edge * (width + overhang) - overhang, after, before);
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
