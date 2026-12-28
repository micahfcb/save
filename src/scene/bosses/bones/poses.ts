/** The jaw laughs separately from the skull. Feet step tail-first before he catches a heel and trips. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, joke = 0): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, legL, legR, cape, , jaw, tail, tip, shinL, shinR, footL, footR] = o;
  const step = sin(way * 4.45) * fast, sway = sin(time * 3.2 + way * 1.8);
  body[0] = 0.023 * sway + 0.053 * fast;
  body[2] = 0.072 * step;
  head[0] = -0.035 * sway;
  head[2] = -body[2] * 0.84 + 0.035 * cos(time * 2);
  left[0] = -0.47 * step;
  right[0] = 0.47 * step;
  legL[0] = 0.48 * step;
  legR[0] = -0.48 * step;
  shinL[0] = 0.34 * Math.max(0, -step);
  shinR[0] = 0.34 * Math.max(0, step);
  footL[0] = -legL[0] - shinL[0];
  footR[0] = -legR[0] - shinR[0];
  jaw[0] = 0.044 + 0.028 * sway;
  tail[1] = 0.24 * sin(time * 3.3 + way * 2);
  tip[1] = 0.22 * sin(time * 3.3 + way * 2 - 0.62);
  cape[0] = -0.11 - 0.29 * fast + 0.08 * sin(time * 7.7);
  cape[2] = 0.17 * step;

  switch (act) {
    case "enter": {
      const peek = sin(PI * k);
      body[2] = -0.20 * peek;
      head[1] = 0.40 * peek;
      head[0] = 0.15 * (1 - k);
      jaw[0] = 0.12 * peek;
      left[0] = -0.57 * peek;
      tail[1] = 0.50 * peek;
      break;
    }
    case "look":
    case "still":
      head[1] = 0.15 * sin(t * 2.9);
      head[2] = -0.13 + 0.06 * cos(t * 3.8);
      left[0] = -0.31;
      right[0] = -0.15;
      jaw[0] = 0.075 + 0.04 * sin(t * 5.1);
      break;
    case "giggle":
      laugh(t, o, 1);
      break;
    case "snatch": {
      const reach = sin(PI * clamp(k * 1.17));
      body[0] = 0.37 * reach;
      head[0] = -0.16 * reach;
      head[1] = -0.15 * reach;
      right[0] = -1.32 * reach;
      right[2] = -0.45 * reach;
      left[2] = 0.42 * reach;
      jaw[0] = 0.22 * reach;
      tail[1] = -0.33 * reach;
      break;
    }
    case "rattle": {
      const wind = smooth(t * 3), buzz = sin(t * 25) * wind;
      body[0] = -0.20 * wind;
      body[2] = 0.071 * buzz;
      head[2] = -0.17 * buzz;
      left[2] = 1.04 * wind;
      right[2] = -1.04 * wind;
      tail[1] = 0.42 * buzz;
      tip[1] = -0.52 * buzz;
      jaw[0] = 0.21 + 0.10 * buzz;
      break;
    }
    case "shake": {
      const slap = sin(PI * clamp(0.11 + 0.89 * k)), toss = sin(t * 30);
      body[0] = 0.32 * slap;
      body[2] = 0.22 * toss * slap;
      head[2] = -0.32 * toss * slap;
      jaw[0] = 0.35 * slap;
      left[2] = 0.66 * slap;
      right[2] = -0.66 * slap;
      tail[1] = 0.63 * toss * slap;
      tip[1] = -0.52 * toss * slap;
      break;
    }
    case "backwalk": {
      const reverse = -way * 5.12, beat = sin(reverse), turn = cos(reverse);
      const move = Math.max(0.56, fast);
      body[0] = -0.15 + 0.046 * turn;
      body[2] = 0.16 * beat;
      head[0] = -0.04;
      head[1] = 0.30 * turn;
      head[2] = -0.16 * beat;
      left[0] = 0.52 * beat;
      right[0] = -0.52 * beat;
      left[2] = 0.66;
      right[2] = -0.66;
      legL[0] = 0.60 * beat * move;
      legR[0] = -0.60 * beat * move;
      shinL[0] = 0.59 * Math.max(0, -beat) * move;
      shinR[0] = 0.59 * Math.max(0, beat) * move;
      footL[0] = -legL[0] - shinL[0] + 0.22 * Math.max(0, -beat);
      footR[0] = -legR[0] - shinR[0] + 0.22 * Math.max(0, beat);
      tail[1] = -0.46 * beat;
      tip[1] = 0.44 * sin(reverse - 0.84);
      jaw[0] = 0.13 + 0.10 * turn;
      break;
    }
    case "trip": {
      const miss = sin(PI * clamp(k / 0.36)), fall = smooth((k - 0.18) / 0.42) * (1 - smooth((k - 0.76) / 0.24));
      body[0] = -0.39 * miss + 0.64 * fall;
      body[2] = -0.57 * fall;
      head[0] = -0.19 * fall;
      head[2] = 0.43 * fall;
      left[0] = -0.73 * fall;
      right[0] = -0.85 * fall;
      left[2] = 0.83 * miss + 0.55 * fall;
      right[2] = -left[2];
      legL[0] = -0.42 * miss;
      shinL[0] = 0.46 * fall;
      footL[0] = 0.22 * fall;
      legR[0] = 0.47 * (miss + fall);
      shinR[0] = -0.25 * miss;
      footR[0] = -0.20 * fall;
      tail[0] = -0.26 * miss + 0.25 * fall;
      tail[1] = 0.31 * miss;
      tip[0] = 0.27 * fall;
      jaw[0] = 0.29 + 0.16 * fall;
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.19 * sin(t * 4.4);
      head[0] = 0.13 + 0.13 * cos(t * 4.4);
      head[2] = 0.28 * sin(t * 4.4 + 1.48);
      left[2] = 0.54;
      right[2] = -0.54;
      jaw[0] = 0.22 + 0.07 * sin(t * 6);
      break;
    case "carried":
    case "flying":
      body[2] = 0.17 * sin(t * 7.4);
      left[2] = 0.83 + 0.26 * sin(t * 13);
      right[2] = -0.83 + 0.26 * sin(t * 13);
      jaw[0] = 0.21;
      tail[1] = 0.52 * sin(t * 9);
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.26;
      head[2] = -0.13;
      left[0] = right[0] = -0.46;
      left[2] = -0.15;
      right[2] = 0.15;
      jaw[0] = 0.055;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0] = right[0] = -1.19;
      jaw[0] = 0.16;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.28;
      jaw[0] = 0.20;
      break;
    case "kick": {
      const kick = sin(PI * clamp(t / 0.25));
      legR[0] = -1.29 * kick;
      footR[0] = 0.42 * kick;
      left[0] = -0.51 * kick;
      right[0] = 0.48 * kick;
      body[0] = -0.15 * kick;
      break;
    }
    case "throwBone": {
      const flick = smooth(t / 0.19);
      body[2] = 0.26 - 0.52 * flick;
      head[0] = -0.12 * flick;
      right[0] = 0.15 - 1.55 * flick;
      right[2] = -1.07 + 1.24 * flick;
      tail[1] = 0.37 - 0.67 * flick;
      jaw[0] = 0.12 + 0.21 * flick;
      break;
    }
    case "cheer":
    case "swapIn":
      body[2] = 0.11 * sin(t * 9);
      head[0] = -0.16;
      left[2] = 1.25 + 0.38 * sin(t * 9);
      right[2] = -1.25 + 0.38 * sin(t * 9);
      jaw[0] = 0.28 + 0.06 * sin(t * 12);
      break;
  }
  if (joke > 0 && act !== "giggle" && act !== "trip") laugh(time, o, Math.min(0.82, joke * 2.1));
  return o;
}

function laugh(t: number, o: Pose, power: number): void {
  const wobble = sin(t * 26), arc = Math.abs(wobble);
  o[J.body][2] += 0.095 * wobble * power;
  o[J.head][0] -= (0.15 + 0.12 * arc) * power;
  o[J.head][2] -= 0.22 * wobble * power;
  o[J.jaw][0] += (0.22 + 0.32 * arc) * power;
  o[J.armL][0] -= 0.49 * power;
  o[J.armR][0] -= 0.61 * power;
  o[J.tail][1] += 0.27 * wobble * power;
  o[J.tailTip][1] -= 0.19 * wobble * power;
}

const rotate = new Matrix4(), pivot = new Matrix4();
const PARENTS = [
  -1, J.body, J.body, J.body, J.body, J.body, J.body, J.head, J.head, J.body,
  J.tail, J.legL, J.legR, J.shinL, J.shinR,
] as const;

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z)
      .multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2]))
      .multiply(rotate.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    const parent = PARENTS[i];
    if (parent >= 0) bones[i].premultiply(bones[parent]);
  });
}
