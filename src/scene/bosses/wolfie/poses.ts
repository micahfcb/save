/** Mouse joints sit under the paper hinges. His costume swings away when the disguise comes loose. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][] & { cover?: number };
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const REVEALED = new Set(["flee", "trap", "dizzy", "carried", "flying", "jailed", "project"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, mask?: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, footL, footR, cape, , tail, earL, earR, paper, wolf, clawsL, clawsR, wolfTail] = o;
  const cover = clamp(mask ?? (act === "flinch" ? 1 - smooth(k) : REVEALED.has(act) ? 0 : 1));
  const peek = 1 - cover, step = sin(way * (4.9 + peek * 2.5)) * fast;
  o.cover = cover;
  body[0] = 0.029 * sin(time * 3.6) + 0.12 * fast;
  body[2] = 0.11 * step;
  head[2] = -0.09 * step + 0.045 * cos(time * 2.37);
  left[0] = -0.59 * step;
  right[0] = 0.59 * step;
  left[2] = 0.13;
  right[2] = -0.13;
  footL[0] = 0.67 * step;
  footR[0] = -0.67 * step;
  cape[0] = -0.12 - 0.43 * fast + 0.07 * sin(time * 7);
  cape[2] = 0.12 * step;
  tail[1] = -0.39 * sin(time * 3.7 + way * 3.1);
  tail[2] = 0.16 * step;
  earL[2] = 0.08 * sin(time * 5.1 + way * 2.6);
  earR[2] = -0.08 * sin(time * 5.1 + way * 2.6 + 0.71);
  paper[2] = -0.29 * peek + 0.065 * step;
  paper[1] = 0.31 * peek;
  wolf[0] = -0.48 * peek;
  wolf[2] = -0.57 * peek - 0.13 * step;
  clawsL[0] = -0.48 * step;
  clawsR[0] = 0.48 * step;
  wolfTail[2] = 0.22 * sin(time * 3.7 + way * 2.4);

  switch (act) {
    case "enter": {
      const strut = sin(PI * k);
      paper[0] = -0.18 * strut;
      paper[2] = -0.23 * strut;
      wolf[1] = 0.3 * strut;
      clawsL[2] = 0.54 * strut;
      clawsR[2] = -0.35 * strut;
      head[0] = 0.1 * strut;
      break;
    }
    case "prowl":
    case "still":
      paper[0] = 0.055 + 0.04 * sin(t * 5.4);
      wolf[1] = 0.19 * sin(t * 3.2);
      wolf[2] += 0.052 * cos(t * 4.6);
      clawsL[2] = 0.25 + 0.19 * sin(t * 4.7);
      clawsR[2] = -0.25 + 0.19 * sin(t * 4.7);
      break;
    case "warn": {
      const crouch = smooth(t * 2.7);
      paper[0] = -0.17 * crouch;
      paper[2] = 0.20 * crouch;
      wolf[0] = 0.16 * crouch;
      wolf[2] = -0.16 * crouch;
      clawsL[2] = 0.62 * crouch;
      clawsR[2] = -1.01 * crouch;
      clawsR[0] = -0.57 * crouch;
      break;
    }
    case "swipe": {
      const swing = smooth(k * 1.6), recoil = sin(PI * clamp(k));
      paper[1] = 0.55 - 1.04 * swing;
      paper[0] = 0.22 * recoil;
      wolf[2] = -0.33 * recoil;
      clawsR[0] = -0.23 - 0.74 * recoil;
      clawsR[1] = 0.24 - 1.05 * swing;
      clawsR[2] = -0.66 + 1.27 * swing;
      clawsL[2] = 0.45 * recoil;
      break;
    }
    case "flinch": {
      const spook = sin(PI * clamp(0.14 + 0.86 * k));
      body[0] = -0.22 * spook;
      body[2] = 0.21 * spook;
      head[0] = -0.18 * spook;
      head[2] = -0.21 * spook;
      left[0] = -1.23 * spook;
      right[0] = -1.03 * spook;
      earL[2] = 0.29 * spook;
      earR[2] = -0.32 * spook;
      tail[2] = 0.32 * spook;
      paper[0] = -0.48 * spook;
      wolf[0] -= 0.32 * spook;
      clawsL[2] = 0.67 * spook;
      clawsR[2] = -0.61 * spook;
      break;
    }
    case "flee": {
      const scurry = sin(way * 7.7 + t * 4.7);
      body[0] = 0.25;
      body[2] = 0.16 * scurry;
      head[0] = -0.16;
      head[1] = 0.44 * sin(t * 4.8);
      head[2] = -0.15 * scurry;
      left[0] = -0.77 * scurry;
      right[0] = 0.77 * scurry;
      footL[0] = 0.86 * scurry;
      footR[0] = -0.86 * scurry;
      earL[0] = -0.17;
      earR[0] = -0.13;
      tail[1] = 0.54 * sin(t * 17);
      break;
    }
    case "trap": {
      const bounce = sin(PI * k);
      body[0] = 0.19 * bounce;
      head[0] = 0.18 * k;
      head[2] = -0.27 * bounce;
      left[2] = 0.84 * bounce;
      right[2] = -0.84 * bounce;
      earL[2] = 0.27 + 0.31 * bounce;
      earR[2] = -0.27 - 0.31 * bounce;
      tail[2] = 0.42 * bounce;
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.23 * sin(t * 4.4);
      head[0] = 0.13 + 0.17 * cos(t * 4.4);
      head[2] = 0.26 * sin(t * 4.4 + 1.3);
      left[2] = 0.59;
      right[2] = -0.59;
      earL[2] = 0.19;
      earR[2] = -0.23;
      break;
    case "carried":
    case "flying":
      body[2] = 0.15 * sin(t * 8.2);
      left[2] = 0.87 + 0.31 * sin(t * 12);
      right[2] = -0.87 + 0.31 * sin(t * 12);
      tail[1] = 0.42 * sin(t * 13);
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.28;
      head[2] = -0.14;
      left[0] = right[0] = -0.39;
      left[2] = -0.20;
      right[2] = 0.20;
      earL[2] = 0.21;
      earR[2] = -0.17;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0] = right[0] = -1.56;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.57;
      break;
    case "kick": {
      const kick = sin(PI * clamp(t / 0.23));
      footR[0] = -1.43 * kick;
      body[0] = -0.18 * kick;
      left[0] = -0.54 * kick;
      right[0] = 0.63 * kick;
      break;
    }
    case "project": {
      const grow = smooth(t / 0.23);
      body[0] = -0.15 * grow;
      head[0] = -0.19 * grow;
      left[2] = 1.45 * grow;
      right[2] = -1.45 * grow;
      left[0] = right[0] = -0.39 * grow;
      earL[2] = -0.18 * grow;
      earR[2] = 0.18 * grow;
      tail[2] = 0.36 * grow;
      break;
    }
    case "cheer":
    case "swapIn":
      body[2] = 0.11 * sin(t * 9);
      left[2] = 1.55 + 0.29 * sin(t * 9);
      right[2] = -1.55 + 0.29 * sin(t * 9);
      break;
  }
  return o;
}

const rotate = new Matrix4(), pivot = new Matrix4();
const PARENTS = [
  -1, J.body, J.body, J.body, -1, -1, J.body, J.head, J.body, J.head, J.head,
  J.body, J.costume, J.costume, J.costume, J.costume,
] as const;

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const next = target.cover ?? 1, old = now.cover ?? next;
  const cover = now.cover = old + (next - old) * soft;
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const bone = bones[i].makeTranslation(x, y, z).multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2])).multiply(rotate.makeRotationX(turn[0]));
    if (i === J.costume) {
      const scale = Math.max(0.0005, cover);
      bone.multiply(rotate.makeScale(scale, scale, scale * (0.75 + 0.25 * scale)));
    }
    bone.multiply(pivot.makeTranslation(-x, -y, -z));
    const parent = PARENTS[i];
    if (parent >= 0) bone.premultiply(bones[parent]);
  });
}
