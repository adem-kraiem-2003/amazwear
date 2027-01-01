import { BLADE_SLOPE, BLADE_WIDTH, RAY_REACH, WALL_HEIGHT } from "./plan";

const float = (value: number) => value.toFixed(5);

/** The part of the ground whose distance to the nearest wall is stored, in metres. */
export const FIELD = { left: -124, bottom: -1, width: 248, height: 70, columns: 2048, rows: 578 } as const;

export const FIELD_VERTEX = `#version 300 es
out vec2 ground;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.;
  ground = vec2(${float(FIELD.left)}, ${float(FIELD.bottom)}) + corner * vec2(${float(FIELD.width)}, ${float(FIELD.height)});
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}`;

export const fieldFragment = (walls: number) => `#version 300 es
precision highp float;
uniform vec4 walls[${walls}];
in vec2 ground;
out vec4 metres;
void main() {
  float nearest = 1e6, side = 1.;
  for (int i = 0; i < ${walls}; i++) {
    vec2 from = walls[i].xy, along = walls[i].zw - from, here = ground - from;
    vec2 gap = here - along * clamp(dot(here, along) / dot(along, along), 0., 1.);
    nearest = min(nearest, dot(gap, gap));
    if ((here.y < 0.) != (here.y < along.y) && here.x < along.x * here.y / along.y) side = -side;
  }
  metres = vec4(side * sqrt(nearest));
}`;

export const VERTEX = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in float ink;
uniform mat4 camera;
out vec3 place, facing;
flat out float isInk;
void main() {
  place = position;
  facing = normal;
  isInk = ink;
  gl_Position = camera * vec4(position, 1.);
}`;

// The shadows are not a picture that gets blurry close up: each point of the plaza looks for the walls on its way to the
// sun, in the stored distances. A shadow is therefore sharp at the foot of its wall and softer far from it.
export const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D field;
uniform vec3 sun;
uniform vec3 negative;
in vec3 place, facing;
flat in float isInk;
out vec4 color;
const float HEIGHT = ${float(WALL_HEIGHT)}, REACH = ${float(RAY_REACH)}, SLOPE = ${float(BLADE_SLOPE)}, HALF_BLADE = ${float(BLADE_WIDTH / 2)};
const float SUN_SIZE = .011, SLANT = ${float(BLADE_SLOPE)};
const vec2 LOW = vec2(${float(FIELD.left)}, ${float(FIELD.bottom)}), SIZE = vec2(${float(FIELD.width)}, ${float(FIELD.height)});

float wallAt(vec2 p) {
  vec2 at = clamp(p, LOW, LOW + SIZE);
  return texture(field, (at - LOW) / SIZE).r + distance(p, at);
}

float behindWalls(vec3 p, float pixel) {
  float run = length(sun.xy);
  vec2 way = sun.xy / run;
  float reach = (HEIGHT - p.z) * run / sun.z, hidden = 0.;
  float t = 0.;
  for (int i = 0; i < 56 && t < reach && hidden < .995; i++) {
    float gap = wallAt(p.xy + way * t);
    float blur = max(t * SUN_SIZE, pixel);
    hidden = max(hidden, clamp(.5 - gap / (2. * blur), 0., 1.) * clamp((reach - t) / (2. * blur), 0., 1.));
    t += max(gap - blur * .5, max(pixel, .03));
  }
  return hidden;
}

float behindBlade(vec3 p, float pixel) {
  float slant = abs(sun.x) < 1e-4 ? 1e-4 : sun.x;
  float a = (-HALF_BLADE - p.x) / slant, b = (HALF_BLADE - p.x) / slant;
  float enter = max(0., min(a, b)), leave = min(max(a, b), (REACH * SLOPE - p.z) / sun.z);
  if (leave <= enter) return 0.;
  float deepest = -1e3;
  for (int i = 0; i < 5; i++) {
    float t = mix(enter, leave, float(i) / 4.);
    vec2 at = p.yz + sun.yz * t;
    deepest = max(deepest, min(REACH - at.x, (at.x * SLOPE - at.y) * .809));
  }
  float blur = max(enter * SUN_SIZE, pixel);
  return clamp(.5 + deepest / (2. * blur), 0., 1.);
}

float skyAbove(vec3 p, vec3 n) {
  if (n.z > .5) {
    float gap = max(0., wallAt(p.xy)), height = max(0., HEIGHT - p.z);
    return 1. - .5 * (1. - gap / sqrt(gap * gap + height * height + 1e-4));
  }
  float open = clamp(wallAt(p.xy + n.xy * 6.) / 6., 0., 1.);
  return mix(.1, .5, open * .55 + .45 * clamp(p.z / HEIGHT, 0., 1.));
}

void main() {
  vec3 n = normalize(facing);
  float pixel = max(length(fwidth(place)) * .5, .002);
  vec3 p = place + n * .04;
  float turned = dot(n, sun);
  float light = turned <= 0. ? 0. : smoothstep(0., .08, turned) * (1. - max(behindWalls(p, pixel), behindBlade(p, pixel)));
  float sky = skyAbove(p, n);
  bool isGround = n.z > .5 && place.z < .5;
  float lit = isGround ? mix(.86, .925, smoothstep(.5, .66, sky)) : n.z > .9 ? 1. : .86 + .14 * turned;
  float shade = .035 + .14 * sky * sky;
  float value = mix(shade, lit, light);
  if (isInk > .5) value = mix(.94, .015, light);

  float line = gl_FragCoord.x - gl_FragCoord.y * SLANT;
  float isNegative = line < negative.x ? negative.y : negative.z;
  value = mix(value, 1. - value, isNegative);
  value += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 90.;
  color = vec4(vec3(value), 1.);
}`;

// The picture of the door: drawn as it is, without light or shadow, so that the page's own copy can take its place.
export const PICTURE_VERTEX = `#version 300 es
uniform mat4 camera;
uniform vec3 corners[4];
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 || gl_VertexID == 2 ? 1. : 0., gl_VertexID >= 2 ? 0. : 1.);
  gl_Position = camera * vec4(corners[gl_VertexID], 1.);
}`;

// It opens behind an edge at 36 degrees: "shape" is its width over its height.
export const PICTURE_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec4 crop;
uniform float open, shape;
in vec2 uv;
out vec4 color;
const float SLANT = ${float(BLADE_SLOPE)};
void main() {
  if (uv.x * shape + uv.y * SLANT > open * (shape + SLANT)) discard;
  color = vec4(texture(picture, crop.xy + uv * crop.zw).rgb, 1.);
}`;
