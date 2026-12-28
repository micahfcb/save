/** The book stays low as a bend travels up the overlapping folds. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

/** Local joint turns in radians about x, y and z. */
export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;
const soft = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const lap = way * 2.7, stride = sin(lap) * fast, wriggle = lap + time * 2.1;
  o[J.body] = [0.034 * cos(lap * 2) * fast, 0, -0.065 * stride];
  o[J.root] = [0.034 * cos(wriggle), 0, 0.055 * sin(wriggle)];
  o[J.waist] = [0, 0.035 * sin(wriggle - 0.4), 0.105 * sin(wriggle - 0.6)];
  o[J.arch] = [0.065 * sin(wriggle - 0.9) + 0.08 * fast, 0, 0.12 * sin(wriggle - 1.3)];
  o[J.neck] = [0.045 * sin(wriggle - 1.4), 0, 0.07 * sin(wriggle - 1.8)];
  o[J.head] = [-0.07 * fast, 0.09 * sin(time * 1.45), -0.12 * sin(wriggle - 1.4)];
  o[J.armL] = [-0.67 * stride, 0, 0.21];
  o[J.armR] = [0.67 * stride, 0, -0.21];
  o[J.legL][0] = 0.48 * stride;
  o[J.legR][0] = -0.48 * stride;
  o[J.cape] = [0.032 * sin(wriggle - 2.1) - 0.19 * fast, 0, -0.04 * stride];
  o[J.tail] = [-0.26 * fast - 0.10 * sin(wriggle - 0.6), 0, 0.15 * stride];

  switch (act) {
    case "enter": {
      const fold = 1 - soft(k * 1.32);
      o[J.root][0] -= 0.44 * fold;
      o[J.waist][2] += 0.54 * fold;
      o[J.arch][2] += 0.55 * fold;
      o[J.neck][0] -= 0.38 * fold;
      o[J.head][2] -= 0.76 * fold;
      o[J.armL][2] += 1.1 * (1 - fold);
      o[J.armR][2] -= 1.1 * (1 - fold);
      break;
    }
    case "build":
      o[J.arch][0] += 0.10;
      o[J.head][0] += 0.12;
      o[J.armL] = [-0.34, 0, 0.33];
      o[J.armR] = [-0.58, 0, -0.28];
      break;
    case "climb":
      o[J.root][0] -= 0.10;
      o[J.arch][0] -= 0.13;
      o[J.neck][0] -= 0.16;
      o[J.head][0] -= 0.09;
      o[J.armL] = [-1.85, -0.25, 0.88];
      o[J.armR] = [-0.48, 0, -0.42];
      break;
    case "rise": {
      const fold = 1 - soft(k * 5), snap = sin(PI * soft(k));
      o[J.root][0] += 0.28 * fold - 0.23 * snap;
      o[J.waist][2] += 0.42 * fold - 0.20 * snap;
      o[J.arch][0] += 0.26 * fold - 0.34 * snap;
      o[J.neck][2] += 0.37 * fold + 0.22 * snap;
      o[J.head][0] += 0.24 * snap;
      o[J.head][2] -= 0.41 * fold + 0.16 * snap;
      o[J.armL] = [-0.55 - 0.3 * snap, 0, 0.35 + 2.04 * snap];
      o[J.armR] = [-0.55 - 0.25 * snap, 0, -0.35 - 1.80 * snap];
      o[J.tail][0] -= 0.43 * snap;
      break;
    }
    case "cheer": {
      const snap = 0.76 + 0.16 * sin(time * 8);
      o[J.root][0] -= 0.27 * snap;
      o[J.arch][0] -= 0.30 * snap;
      o[J.head][0] += 0.23 * snap;
      o[J.armL][2] += 2.2 * snap;
      o[J.armR][2] -= 2.0 * snap;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed": {
      const sway = sin(t * 3.7 + 0.8);
      o[J.waist][2] += sway * 0.22;
      o[J.arch][2] += sin(t * 3.7 - 0.2) * 0.32;
      o[J.arch][0] += 0.20;
      o[J.neck][2] += sin(t * 3.7 - 0.8) * 0.22;
      o[J.head] = [0.18, 0.26 * cos(t * 3.7), sway * -0.38];
      o[J.armL][2] += 0.68;
      o[J.armR][2] -= 0.55;
      break;
    }
    case "jailed":
    case "sorry":
      o[J.arch][0] = 0.27;
      o[J.head][0] = 0.29;
      o[J.armL] = [-0.92, 0, -0.22];
      o[J.armR] = [-0.91, 0, 0.22];
      break;
    case "grab":
    case "toss":
    case "spin":
      o[J.armL][0] = o[J.armR][0] = -1.52;
      o[J.neck][0] += 0.17;
      break;
    case "carry":
    case "catchAndSlam":
      o[J.armL][0] = o[J.armR][0] = -2.78;
      break;
    case "kick": {
      const swing = sin(Math.min(1, t / 0.24) * PI);
      o[J.legR][0] = -1.3 * swing;
      o[J.body][0] -= 0.13 * swing;
      o[J.armL][0] -= 0.87 * swing;
      o[J.armR][0] += 0.72 * swing;
      break;
    }
  }
  return o;
}

const tree = [
  [J.body, -1], [J.root, J.body], [J.waist, J.root], [J.arch, J.waist], [J.neck, J.arch], [J.head, J.neck],
  [J.armL, J.arch], [J.armR, J.arch], [J.legL, J.body], [J.legR, J.body], [J.cape, J.arch], [J.tail, J.body],
] as const;
const m = new Matrix4(), translate = new Matrix4();

/** Build the chain from the binding to the head so each fold carries the one above it. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, blend: number): void {
  for (const [i, parent] of tree) {
    const turn = now[i];
    for (const axis of [0, 1, 2]) turn[axis] += (to[i][axis] - turn[axis]) * blend;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z)
      .multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]))
      .multiply(translate.makeTranslation(-x, -y, -z));
    if (parent >= 0) bones[i].premultiply(bones[parent]);
  }
}
