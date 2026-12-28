/** The handles and face turn with the pot. Its little feet stay under the wheel-thrown body. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;
const smooth = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const roll = sin(time * 3.2), step = sin(way * 3.2) * fast;
  o[J.body] = [.025 * sin(time * 2.8) + .07 * fast, 0, .052 * roll + .08 * step];
  o[J.head] = [0, .042 * sin(time * 1.7), .03 * sin(time * 2.5 - .6)];
  o[J.armL] = [-.04 * step, 0, .025 * roll];
  o[J.armR] = [.04 * step, 0, .025 * roll];
  o[J.legL][0] = .63 * step;
  o[J.legR][0] = -.63 * step;
  o[J.cape][0] = -.09 * fast;

  switch (act) {
    case "enter": {
      const settle = 1 - smooth(k * 1.45);
      o[J.body] = [-.16 * settle, 0, .23 * settle * sin(11 * t)];
      o[J.head][0] = .058 * settle * cos(9 * t);
      break;
    }
    case "shape":
    case "pinch":
    case "work":
      o[J.body] = [.035 * sin(t * 2.4), 0, .10 * sin(t * 3.7)];
      o[J.head] = [.044, .032 * sin(t * 3.2), -.033 * sin(t * 3.7)];
      o[J.armL][2] = -.047;
      o[J.armR][2] = .047;
      break;
    case "match":
    case "release":
    case "cheer": {
      const snap = act === "cheer" ? .70 + .19 * sin(time * 7) : sin(PI * smooth(k));
      o[J.body][0] -= .18 * snap;
      o[J.body][2] += .12 * snap * sin(t * 7);
      o[J.head][0] += .052 * snap;
      o[J.armL][2] += .16 * snap;
      o[J.armR][2] -= .15 * snap;
      break;
    }
    case "wobble":
    case "miss":
    case "stuck": {
      const slosh = sin(t * 10.5), lean = .16 + .07 * sin(t * 4.5);
      o[J.body] = [.08 + .08 * sin(t * 7), 0, slosh * lean];
      o[J.head] = [.041, .045 * sin(t * 6.5), -.07 * slosh];
      o[J.armL][2] = .065 * slosh;
      o[J.armR][2] = .065 * slosh;
      break;
    }
    case "tip":
    case "topple":
    case "hurt": {
      const over = sin(PI * smooth(k));
      o[J.body] = [-.22 * over, 0, .37 * over];
      o[J.head][0] += .067 * over;
      o[J.legR][0] -= .70 * over;
      o[J.cape][0] -= .23 * over;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      o[J.body] = [.125 * cos(t * 4.2), 0, .25 * sin(t * 3.7 + .6)];
      o[J.head] = [.05, .065 * sin(t * 3.7), -.09 * sin(t * 3.7 + 1.2)];
      break;
    case "jailed":
    case "sorry":
      o[J.body] = [.16, 0, -.10];
      o[J.head][0] = .064;
      break;
    case "grab":
    case "carry":
    case "catchAndSlam":
    case "spin":
    case "toss":
      o[J.body][0] += .15;
      o[J.armL][0] = o[J.armR][0] = -.12;
      break;
    case "kick": {
      const swing = sin(PI * Math.min(1, t / .26));
      o[J.body][0] += .22 * swing;
      o[J.legR][0] = -1.34 * swing;
      break;
    }
  }
  return o;
}

const m = new Matrix4(), translate = new Matrix4();
/** Set rest-to-posed transforms. The optional wheel shaping is applied after this. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, blend: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * blend;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z).multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(translate.makeTranslation(-x, -y, -z));
    if (i !== J.body && i !== J.legL && i !== J.legR) bones[i].premultiply(bones[J.body]);
  });
}
