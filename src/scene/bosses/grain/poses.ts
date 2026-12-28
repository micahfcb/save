/** The rice wrestler keeps his belly toward the viewer as the mat folds from the sides. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;
const ease = (x: number) => { const q = Math.max(0, Math.min(1, x)); return q * q * (3 - 2 * q); };

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const step = sin(way * 3.4) * fast, sway = sin(time * 2.9);
  o[J.body] = [.032 * sin(time * 2.3) + .10 * fast, 0, .042 * sway + .09 * step];
  o[J.head] = [0, .044 * sin(time * 1.7), -.04 * sway];
  o[J.armL] = [-.31 - .68 * step, -.11, .34];
  o[J.armR] = [-.31 + .68 * step, .11, -.34];
  o[J.legL][0] = .68 * step;
  o[J.legR][0] = -.68 * step;
  o[J.cape][0] = -.22 * fast;

  switch (act) {
    case "enter": {
      const bow = sin(PI * ease(k));
      o[J.body][0] += .27 * bow;
      o[J.head][0] += .045 * bow;
      o[J.armL][2] += .81 * (1 - bow);
      o[J.armR][2] -= .81 * (1 - bow);
      break;
    }
    case "gather":
    case "guide":
    case "lead":
    case "chase":
      o[J.body][0] += .08;
      o[J.armL][0] -= .31;
      o[J.armR][0] -= .31;
      break;
    case "hold":
    case "ready":
    case "center":
    case "centered":
      o[J.body] = [.10, 0, .042 * sin(3 * t)];
      o[J.armL] = [-.71, -.10, .72];
      o[J.armR] = [-.71, .10, -.72];
      o[J.head][0] = .10;
      break;
    case "fold":
    case "wrap":
      o[J.body] = [.105, 0, .19 * sin(t * 7.1)];
      o[J.armL] = [-1.09, -.22, .11];
      o[J.armR] = [-1.09, .22, -.11];
      o[J.head] = [-.055, .11 * sin(t * 8.2), -.08 * sin(t * 7.1)];
      break;
    case "tuck":
    case "miss":
    case "stuck":
      o[J.body] = [.16, 0, .19 * cos(t * 5.6)];
      o[J.armL] = [-1.47, -.18, 1.1];
      o[J.armR] = [-.57, .12, -.53];
      o[J.head] = [.066, -.09, .045];
      break;
    case "cheer":
    case "rolled":
    case "match": {
      const puff = .55 + .39 * sin(t * 8.2);
      o[J.body][0] -= .18 * puff;
      o[J.head][0] += .072 * puff;
      o[J.armL][2] += 1.81 * puff;
      o[J.armR][2] -= 1.78 * puff;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      o[J.body] = [.075 * cos(t * 4.1), 0, .19 * sin(t * 3.9 + .3)];
      o[J.head] = [.05, .095 * sin(t * 3.9), -.09 * sin(t * 3.9 - .5)];
      o[J.armL][2] += .50;
      o[J.armR][2] -= .50;
      break;
    case "jailed":
    case "sorry":
      o[J.body] = [.17, 0, -.055];
      o[J.head][0] = .12;
      o[J.armL] = [-.53, -.36, -.28];
      o[J.armR] = [-.53, .36, .28];
      break;
    case "grab":
    case "spin":
    case "toss":
      o[J.armL][0] = o[J.armR][0] = -1.49;
      break;
    case "carry":
    case "catchAndSlam":
      o[J.armL][0] = o[J.armR][0] = -2.76;
      break;
    case "kick": {
      const swing = sin(PI * Math.min(1, t / .27));
      o[J.legR][0] -= 1.29 * swing;
      o[J.body][0] += .14 * swing;
      o[J.armL][0] -= .63 * swing;
      o[J.armR][0] += .62 * swing;
      break;
    }
  }
  return o;
}

const m = new Matrix4(), t = new Matrix4();
/** Use rest-space pivots. Feet stay planted while the rice and upper body lean. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, blend: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * blend;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z).multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(t.makeTranslation(-x, -y, -z));
    if (i !== J.body && i !== J.legL && i !== J.legR) bones[i].premultiply(bones[J.body]);
  });
}
