import { PLAN_CENTRE, type Point } from "./plan";

/** Where the plaza is seen from. Angles in degrees, lengths in metres. */
export type View = {
  target: readonly [x: number, y: number, z: number];
  /** 0 from the south, 90 from the east. */
  azimuth: number;
  /** 90 from straight above, 0 from the ground. */
  elevation: number;
  /** Horizontal angle of the lens: a very long one shows a flat plan. */
  lens: number;
  /** Width of the picture at the target. */
  span: number;
  /** Where the target lands, from the middle of the picture, as a share of half its width and height. */
  shift: Point;
};

export type Shot = View & { at: number };

const RADIANS = Math.PI / 180;
const FLAT_LENS = 3;
const SCENE_DEPTH = 420;
const NEAREST = 0.4;

/** The plan, placed exactly over the logo drawn in the page. */
export function planView(span: number, shift: Point): View {
  return { target: [...PLAN_CENTRE, 0], azimuth: 0, elevation: 90, lens: FLAT_LENS, span, shift };
}

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function viewAt(shots: readonly Shot[], progress: number): View {
  const next = shots.findIndex((shot) => shot.at > progress);
  if (next === 0) return shots[0];
  if (next === -1) return shots[shots.length - 1];
  const [from, to] = [shots[next - 1], shots[next]];
  const share = ease((progress - from.at) / (to.at - from.at));
  // Sizes change by a constant ratio: a camera that goes ten times closer would rush at the end otherwise.
  const scale = (a: number, b: number) => a * (b / a) ** share;
  return {
    target: [0, 1, 2].map((axis) => mix(from.target[axis], to.target[axis], share)) as unknown as View["target"],
    azimuth: mix(from.azimuth, to.azimuth, share),
    elevation: mix(from.elevation, to.elevation, share),
    lens: scale(from.lens, to.lens),
    span: scale(from.span, to.span),
    shift: [mix(from.shift[0], to.shift[0], share), mix(from.shift[1], to.shift[1], share)],
  };
}

/** Column-major matrix from the plaza to the screen. */
export function projection(view: View, ratio: number): Float32Array {
  const [az, el] = [view.azimuth * RADIANS, view.elevation * RADIANS];
  const zoom = 1 / Math.tan((view.lens * RADIANS) / 2);
  const distance = (view.span / 2) * zoom;
  const right = [Math.cos(az), Math.sin(az), 0];
  const back = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)];
  const up = [
    back[1] * right[2] - back[2] * right[1],
    back[2] * right[0] - back[0] * right[2],
    back[0] * right[1] - back[1] * right[0],
  ];
  const near = Math.max(NEAREST, distance - SCENE_DEPTH);
  const far = distance + SCENE_DEPTH;
  const dot = (axis: readonly number[]) => axis[0] * view.target[0] + axis[1] * view.target[1] + axis[2] * view.target[2];

  const matrix = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    const x = i < 3 ? right[i] : -dot(right);
    const y = i < 3 ? up[i] : -dot(up);
    const depth = i < 3 ? -back[i] : dot(back) + distance;
    matrix.set(
      [
        x * zoom + view.shift[0] * depth,
        y * zoom * ratio + view.shift[1] * depth,
        depth * ((far + near) / (far - near)) - (i < 3 ? 0 : (2 * far * near) / (far - near)),
        depth,
      ],
      i * 4,
    );
  }
  return matrix;
}
