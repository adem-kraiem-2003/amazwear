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

/** `rest`: the camera comes to a stop there. It goes through the other shots without braking. */
export type Shot = View & { at: number; rest?: boolean };

const RADIANS = Math.PI / 180;
const FLAT_LENS = 3;
const SCENE_DEPTH = 420;
const NEAREST = 0.4;

/** The plan, placed exactly over the logo drawn in the page. */
export function planView(span: number, shift: Point): View {
  return { target: [...PLAN_CENTRE, 0], azimuth: 0, elevation: 90, lens: FLAT_LENS, span, shift };
}

// Places and angles are mixed as they are, sizes by ratio: a camera that goes ten times closer would rush at the end.
const channelsOf = ({ target, azimuth, elevation, lens, span, shift }: View): number[] => [
  ...target,
  azimuth,
  elevation,
  Math.log(lens),
  Math.log(span),
  ...shift,
];

const viewOf = ([x, y, z, azimuth, elevation, lens, span, left, up]: readonly number[]): View => ({
  target: [x, y, z],
  azimuth,
  elevation,
  lens: Math.exp(lens),
  span: Math.exp(span),
  shift: [left, up],
});

/** The speeds of all the channels through a shot: none at a rest, at an end or where one turns back. */
function speedsAt(shots: readonly Shot[], index: number): number[] {
  const here = channelsOf(shots[index]);
  if (index === 0 || index === shots.length - 1 || shots[index].rest) return here.map(() => 0);
  const [previous, next] = [shots[index - 1], shots[index + 1]];
  const [from, to] = [channelsOf(previous), channelsOf(next)];
  return here.map((value, i) => {
    const before = (value - from[i]) / (shots[index].at - previous.at);
    const after = (to[i] - value) / (next.at - shots[index].at);
    // The harmonic mean is never more than twice the slower side, so nothing goes past the next shot.
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
}

/** Through the shots on quintic curves without acceleration at them: speed and acceleration never jump. */
export function viewAt(shots: readonly Shot[], progress: number): View {
  if (progress <= shots[0].at) return shots[0];
  const next = shots.findIndex((shot) => shot.at > progress);
  if (next === -1) return shots[shots.length - 1];
  const [from, to] = [channelsOf(shots[next - 1]), channelsOf(shots[next])];
  const [leaving, coming] = [speedsAt(shots, next - 1), speedsAt(shots, next)];
  const length = shots[next].at - shots[next - 1].at;
  const t = (progress - shots[next - 1].at) / length;
  const arrived = t * t * t * (t * (t * 6 - 15) + 10);
  const carried = t - t * t * t * (t * (t * 3 - 8) + 6);
  const taken = t * t * t * (t * (7 - 3 * t) - 4);
  return viewOf(from.map((value, i) => value + (to[i] - value) * arrived + length * (leaving[i] * carried + coming[i] * taken)));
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
