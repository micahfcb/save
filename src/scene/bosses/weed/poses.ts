/** Leaf hands, a supple stem and two layers of petals. The outer crown wilts first in shade. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][] & { crown?: [number, number, number] };
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, rootL, rootR, cape, , outer, inner, seeds] = o;
  const step = sin(way * 4.31) * fast, breeze = sin(time * 3.31);
  body[0] = 0.03 * breeze + 0.13 * fast;
  body[2] = 0.08 * step;
  head[2] = -body[2] * 0.72 + 0.065 * cos(time * 2.2);
  left[0] = -0.63 * step;
  right[0] = 0.63 * step;
  left[2] = 0.13 + 0.066 * breeze;
  right[2] = -0.13 + 0.066 * breeze;
  rootL[0] = 0.52 * step;
  rootR[0] = -0.52 * step;
  cape[0] = -0.12 - 0.5 * fast + 0.090 * sin(time * 6.6);
  outer[2] = 0.039 * breeze;
  inner[2] = -0.023 * breeze;
  seeds[2] = 0.09 * sin(time * 6.2);

  switch (act) {
    case "enter": {
      const show = sin(PI * clamp(k)), spring = 1 - clamp(t * 2.3);
      body[2] = -0.22 * show;
      head[0] = 0.18 * spring;
      head[2] = 0.36 * show;
      left[2] = 0.61 + show;
      right[0] = -0.54 * show;
      outer[2] = 0.21 * show;
      break;
    }
    case "sun":
    case "still":
      body[0] = -0.06 + 0.032 * breeze;
      head[0] = -0.17 + 0.042 * breeze;
      left[2] = 0.53 + 0.18 * sin(t * 4.5);
      right[0] = -0.32;
      right[2] = -0.42 + 0.11 * cos(t * 4.5);
      inner[2] += 0.035;
      break;
    case "aim": {
      const breathe = clamp(t * 2.5), tremble = sin(t * 17.5) * breathe;
      body[0] = -0.22 * breathe;
      body[2] = 0.052 * tremble;
      head[0] = -0.15 * breathe;
      head[2] = 0.039 * tremble;
      left[0] = right[0] = -0.30 * breathe;
      left[2] = 0.91 * breathe;
      right[2] = -0.91 * breathe;
      seeds[0] = -0.34 * breathe;
      seeds[2] = 0.12 * tremble;
      o.crown = [1.08 + 0.10 * breathe, 1.0 + 0.08 * breathe, 1.04 + 0.08 * breathe];
      break;
    }
    case "gust": {
      const blow = sin(PI * clamp(0.20 + k * 0.80)), flutter = sin(t * 39);
      body[0] = 0.50 * blow;
      head[0] = -0.31 * blow;
      head[2] = 0.07 * flutter * blow;
      left[0] = 0.76 * blow;
      right[0] = 0.72 * blow;
      left[2] = 0.55;
      right[2] = -0.55;
      outer[0] = 0.13 * blow;
      outer[2] = 0.13 * flutter * blow;
      inner[2] = -0.07 * flutter * blow;
      seeds[0] = -0.39 * blow;
      seeds[2] = -0.25 * flutter * blow;
      o.crown = [0.99 - 0.10 * blow, 1.07 + 0.1 * blow, 1.07 - 0.20 * blow];
      break;
    }
    case "shade":
    case "stuck": {
      const wilt = 0.39 + 0.61 * clamp(t * 2.8);
      body[0] = 0.20 * wilt;
      body[2] = -0.18 * wilt;
      head[0] = 0.38 * wilt;
      head[2] = 0.27 * wilt + 0.03 * sin(t * 7.7);
      left[0] = -0.35 * wilt;
      right[0] = -0.58 * wilt;
      left[2] = 0.16;
      right[2] = -0.75 * wilt;
      outer[0] = 0.32 * wilt;
      inner[0] = 0.14 * wilt;
      seeds[0] = 0.38 * wilt;
      o.crown = [1 - 0.29 * wilt, 1 - 0.13 * wilt, 1 - 0.31 * wilt];
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.24 * sin(t * 4.5);
      head[0] = 0.16 + 0.18 * cos(t * 4.5);
      head[2] = 0.32 * sin(t * 4.5 + 1.45);
      left[2] = 0.52;
      right[2] = -0.52;
      outer[2] = 0.23 * sin(t * 4.5 + 0.8);
      inner[2] = -outer[2] * 0.55;
      seeds[2] = -outer[2];
      o.crown = [0.89, 0.97, 0.89];
      break;
    case "carried":
    case "flying":
      body[2] = 0.23 * sin(t * 7);
      left[2] = 0.86 + 0.42 * sin(t * 13.5);
      right[2] = -0.86 + 0.42 * sin(t * 13.5);
      outer[2] = 0.21 * sin(t * 9);
      inner[2] = -outer[2];
      break;
    case "jailed":
    case "sorry":
      body[0] = 0.13;
      head[0] = 0.29;
      head[2] = -0.13;
      left[0] = right[0] = -0.38;
      left[2] = -0.28;
      right[2] = 0.28;
      o.crown = [0.81, 0.90, 0.83];
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0] = right[0] = -1.63;
      left[2] = -0.12;
      right[2] = 0.12;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.70;
      left[2] = 0.17;
      right[2] = -0.17;
      break;
    case "kick": {
      const kick = sin(PI * clamp(t / 0.24));
      rootR[0] = -1.31 * kick;
      body[0] = -0.16 * kick;
      left[0] = -0.51 * kick;
      right[0] = 0.62 * kick;
      break;
    }
    case "blowSeed": {
      const hush = clamp(t / 0.18);
      body[0] = -0.09 + 0.33 * hush;
      body[2] = 0.16 - 0.34 * hush;
      head[0] = -0.09 * hush;
      left[2] = 0.57;
      right[0] = -1.11 + 0.64 * hush;
      seeds[0] = -0.41 * hush;
      o.crown = [1.1 - 0.15 * hush, 1.04, 1.12];
      break;
    }
    case "cheer":
    case "swapIn":
      body[2] = 0.12 * sin(t * 9);
      head[0] = -0.15;
      left[2] = 1.65 + 0.35 * sin(t * 9);
      right[2] = -1.65 + 0.35 * sin(t * 9);
      break;
  }
  return o;
}

const rotate = new Matrix4(), pivot = new Matrix4();
const PARENTS = [-1, J.body, J.body, J.body, -1, -1, J.body, J.head, J.head, J.head, J.head] as const;

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const crown = now.crown ??= [1, 1, 1];
  for (const i of [0, 1, 2]) crown[i] += ((target.crown?.[i] ?? 1) - crown[i]) * soft;
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const bone = bones[i].makeTranslation(x, y, z)
      .multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2]))
      .multiply(rotate.makeRotationX(turn[0]));
    if (i >= J.outer) {
      const scale = crown[i - J.outer];
      bone.multiply(rotate.makeScale(scale, scale, 1 + (1 - scale) * 0.75));
    }
    bone.multiply(pivot.makeTranslation(-x, -y, -z));
    const parent = PARENTS[i];
    if (parent >= 0) bone.premultiply(bones[parent]);
  });
}
