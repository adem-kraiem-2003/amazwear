import type { Build, MannequinModel } from "@/lib/mannequin";

const VERTEX = `#version 300 es
in vec3 position, normal, thinP, heavyP, tallP, thinN, heavyN, tallN;
in float shade;
uniform float scales[8];
uniform vec3 build;
uniform float turn, size, ratio;
out vec3 vNormal, vEye;
out float vShade;
const float TILT = .09, DISTANCE = 4.2, FRAME = 1.9;
void main() {
  vec3 p = position * scales[0] + thinP * scales[2] * build.x + heavyP * scales[3] * build.y + tallP * scales[4] * build.z;
  vec3 n = normal * scales[1] + thinN * scales[5] * build.x + heavyN * scales[6] * build.y + tallN * scales[7] * build.z;
  mat3 spin = mat3(cos(turn), 0, -sin(turn), 0, 1, 0, sin(turn), 0, cos(turn));
  mat3 tilt = mat3(1, 0, 0, 0, cos(TILT), sin(TILT), 0, -sin(TILT), cos(TILT));
  p = tilt * (spin * p * size - vec3(0, .5, 0));
  vNormal = tilt * spin * n;
  vEye = vec3(0, 0, DISTANCE) - p;
  vShade = shade;
  float depth = DISTANCE - p.z;
  float zoom = FRAME * DISTANCE;
  gl_Position = vec4(p.x * zoom / ratio, p.y * zoom, -p.z / 1.2 * depth, depth);
}`;

// A satin graphite figure between two studio soft boxes and a light above.
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal, vEye;
in float vShade;
out vec4 color;
const vec3 GRAPHITE = vec3(.034, .034, .037);
float softBox(vec3 ray, vec3 place, float from, float to) { return smoothstep(from, to, dot(ray, normalize(place))); }
void main() {
  vec3 n = normalize(vNormal), eye = normalize(vEye), ray = reflect(-eye, n);
  float facing = max(dot(n, eye), 0.);
  float key = max(0., (dot(n, normalize(vec3(-.8, .75, .7))) + .3) / 1.3);
  float fill = max(0., (dot(n, normalize(vec3(.9, .2, .55))) + .5) / 1.5);
  vec3 body = GRAPHITE * (key * 1.15 * mix(.6, 1., vShade) + (fill * .3 + (n.y * .5 + .5) * .3) * vShade + .06);
  float gloss = .05 + .7 * pow(1. - facing, 4.);
  float lights = softBox(ray, vec3(-.85, .5, .55), .35, .98) * 1.6
    + softBox(ray, vec3(1., .25, -.15), .5, .98) * 1.5
    + softBox(ray, vec3(-1., .2, -.6), .6, 1.) * .9
    + softBox(ray, vec3(0., 1., .15), .45, 1.) * .8 + .1;
  vec3 lit = body + gloss * lights * mix(.25, 1., vShade);
  color = vec4(pow(clamp(lit, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

const COLUMN_NAMES = ["position", "normal", "thinP", "heavyP", "tallP", "thinN", "heavyN", "tallN"];
const FRAME_HEIGHT_CM = 204;
const MAX_PIXEL_RATIO = 2;

export type MannequinRenderer = {
  draw: (build: Build, turn: number) => void;
  dispose: () => void;
};

function compile(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function createMannequinRenderer(canvas: HTMLCanvasElement, model: MannequinModel): MannequinRenderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const program = gl && compile(gl);
  if (!gl || !program) return null;

  const feed = (name: string, data: Int16Array | Int8Array, width: number, normalized: boolean) => {
    const place = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, width, data instanceof Int16Array ? gl.SHORT : gl.BYTE, normalized, 0, 0);
  };
  model.columns.forEach((data, i) => feed(COLUMN_NAMES[i], data, 3, true));
  feed("shade", model.shade, 1, true);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.triangles, gl.STATIC_DRAW);

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.uniform1fv(gl.getUniformLocation(program, "scales"), model.scales);
  const at = {
    build: gl.getUniformLocation(program, "build"),
    turn: gl.getUniformLocation(program, "turn"),
    size: gl.getUniformLocation(program, "size"),
    ratio: gl.getUniformLocation(program, "ratio"),
  };

  return {
    draw({ thin, heavy, tall, heightCm }, turn) {
      const density = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const width = Math.round(canvas.clientWidth * density);
      const height = Math.round(canvas.clientHeight * density);
      if (!width || !height) return;
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(at.build, thin, heavy, tall);
      gl.uniform1f(at.turn, turn);
      gl.uniform1f(at.size, heightCm / FRAME_HEIGHT_CM);
      gl.uniform1f(at.ratio, width / height);
      gl.drawElements(gl.TRIANGLES, model.triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
