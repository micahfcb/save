/** The wafer joints carry their own arms, shoes and faces. The filling stretches between them. */
import { Matrix4 } from "three";
import type { Boss } from "../../../contract.ts";
import { J, JOINT, WAFER_X, type TwinMood } from "./model.ts";

type Turn = [number, number, number];
type Wafer = [x: number, y: number, z: number, yaw: number];
export type Mechanism = { left?: Wafer; right?: Wafer; turn?: number; split?: number };
export type Pose = Turn[] & { left?: Turn; right?: Turn; cream?: Turn };

const { PI, sin, cos } = Math;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };

export function mechanism(b: Boss): Mechanism {
  const c = cos(PI - b.heading), s = sin(PI - b.heading);
  const size = Math.max(0.01, b.size);
  const part = (i: number, side: number): Wafer | undefined => {
    const p = b.parts?.[i];
    if (!p) return;
    const x = p.pos[0] - b.pos[0], z = p.pos[2] - b.pos[2];
    return [(c * x - s * z) / size - side * WAFER_X, (p.pos[1] - b.pos[1]) / size,
      (s * x + c * z) / size, b.heading - p.heading];
  };
  return { left: part(3, -1), right: part(4, 1), turn: b.x.turn, split: b.x.split };
}

export function moodOf(act: string, progress: number): TwinMood {
  switch (act) {
    case "enter": return ["proud", "glad"];
    case "yawn": return progress < 0.23 ? ["asleep", "smug"] : progress < 0.73 ? ["shout", "asleep"] : ["glad", "shout"];
    case "warn": return ["angry", "scared"];
    case "splash":
    case "creak": return ["angry", "shout"];
    case "split": return ["scared", "dizzy"];
    case "dizzy":
    case "squashed": return ["dizzy", "dizzy"];
    case "carry":
    case "carried":
    case "fly":
    case "flying": return ["scared", "shout"];
    case "jail":
    case "jailed":
    case "sorry": return ["sad", "sad"];
    case "clap": return ["shout", "proud"];
    case "turned": return ["angry", "smug"];
    default: return ["smug", "glad"];
  }
}

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, cookie?: Mechanism): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, armL, armR, legL, legR, cape, waferL, waferR] = o;
  const wave = sin(time * 2.5), step = sin(way * 5.4) * fast;
  const left = cookie?.left, right = cookie?.right;
  const split = Math.max(0, cookie?.split ?? (act === "split" ? smooth(k) * 1.26 : 0));
  o.left = left ? [left[0], left[1], left[2]] : [-split, 0, 0];
  o.right = right ? [right[0], right[1], right[2]] : [split, 0, 0];
  o.cream = [1 + 0.05 * wave, 1 - 0.025 * wave, 1 - 0.02 * wave];
  body[0] = 0.025 * wave + 0.095 * fast;
  body[2] = step * 0.085;
  head[2] = -step * 0.105;
  waferL[1] = (left?.[3] ?? 0) - 0.055;
  waferR[1] = (right?.[3] ?? 0) + 0.055;
  waferL[2] = -0.027 * wave;
  waferR[2] = 0.023 * wave;
  armL[0] = -0.50 * step;
  armR[0] = 0.50 * step;
  armL[2] = -0.24;
  armR[2] = 0.24;
  legL[0] = 0.71 * step;
  legR[0] = -0.71 * step;
  cape[0] = -0.13 - 0.44 * fast + 0.072 * sin(time * 6.8);
  cape[2] = 0.15 * step;

  switch (act) {
    case "enter": {
      const shimmy = sin(PI * k);
      waferL[2] -= 0.14 * shimmy;
      waferR[2] += 0.22 * shimmy;
      armL[2] = -0.85 * shimmy;
      armR[2] = (0.8 + 0.28 * sin(t * 16)) * shimmy;
      break;
    }
    case "idle":
    case "still":
      waferL[1] += 0.10 * sin(time * 1.4);
      waferR[1] -= 0.12 * sin(time * 1.4 + 0.48);
      break;
    case "yawn": {
      const stretch = sin(PI * smooth(k)), late = sin(PI * clamp((k - 0.32) / 0.68));
      o.left[0] -= 0.19 * stretch;
      o.right[0] += 0.18 * late;
      waferL[0] -= 0.29 * stretch;
      waferR[0] -= 0.24 * late;
      waferL[2] += 0.18 * stretch;
      waferR[2] -= 0.18 * late;
      armL[0] = -1.57 * stretch;
      armL[2] = 0.48 * stretch;
      armR[2] = 1.3 * late;
      o.cream = [1 + 0.34 * stretch, 1 + 0.08 * late, 1 + 0.055 * stretch];
      break;
    }
    case "warn":
      body[0] = -0.07 - 0.08 * sin(t * 8);
      waferL[0] = 0.13 * smooth(k);
      waferR[0] = -0.12 * smooth(k);
      armL[0] = -0.65 * smooth(k);
      armR[2] = 0.81 * smooth(k);
      break;
    case "splash": {
      const kick = sin(PI * k);
      body[0] = -0.23 * kick;
      waferL[2] -= 0.24 * kick;
      waferR[2] += 0.24 * kick;
      armL[2] = -1.47 * kick;
      armR[2] = 1.42 * kick;
      break;
    }
    case "turn":
    case "creak": {
      const load = cookie?.turn ?? smooth(k), strain = sin(t * 25) * load;
      if (!right && !left) waferR[1] += load * 0.91;
      waferL[0] = 0.039 * strain;
      waferR[0] = -0.047 * strain;
      waferR[2] -= 0.12 * load;
      armL[0] = -0.72 * load;
      armR[0] = -1.2 * load;
      armR[2] = 0.71 * strain;
      o.cream = [1 + 0.28 * load, 1 - 0.13 * load, 1 - 0.06 * load];
      break;
    }
    case "split": {
      const snap = sin(PI * clamp(k * 1.3));
      waferL[2] += 0.29 * snap;
      waferR[2] -= 0.39 * snap;
      waferL[1] -= 0.23 * snap;
      waferR[1] += 0.24 * snap;
      armL[2] = -1.75 * snap;
      armR[2] = 1.76 * snap;
      break;
    }
    case "dizzy":
    case "squashed":
      waferL[2] = 0.23 * sin(t * 4.4);
      waferR[2] = 0.24 * sin(t * 4.4 + 1.4);
      waferL[0] = 0.13 * cos(t * 4.4);
      waferR[0] = 0.12 * cos(t * 4.4 + 1.1);
      armL[2] = -0.72;
      armR[2] = 0.76;
      break;
    case "carried":
    case "flying":
      waferL[2] += 0.13 * sin(t * 9);
      waferR[2] += 0.17 * sin(t * 9 + 1.5);
      armL[2] = -1.25 + 0.33 * sin(t * 13);
      armR[2] = 1.25 + 0.34 * sin(t * 13);
      break;
    case "jailed":
    case "sorry":
      waferL[0] = 0.24;
      waferR[0] = 0.32;
      waferL[2] = -0.05;
      waferR[2] = 0.06;
      armL[0] = armR[0] = -0.43;
      break;
    case "grab":
    case "spin":
    case "toss":
      armL[0] = armR[0] = -1.61;
      break;
    case "carry":
    case "catchAndSlam":
      armL[0] = armR[0] = -2.56;
      break;
    case "kick":
      legR[0] = -1.43 * sin(PI * clamp(t / 0.22));
      armL[0] = -0.56;
      armR[0] = 0.63;
      break;
    case "clap": {
      const ready = sin(PI * smooth(k));
      const hit = smooth((k - 0.24) * 2.4);
      o.left[0] -= 0.23 * ready;
      o.right[0] += 0.23 * ready;
      waferL[1] -= 0.44 * ready;
      waferR[1] += 0.44 * ready;
      armL[0] = armR[0] = -0.98 - 0.33 * hit;
      armL[2] = -0.82 + 1.31 * hit;
      armR[2] = 0.82 - 1.31 * hit;
      o.cream = [1 + 0.39 * ready, 1 - 0.08 * ready, 1];
      break;
    }
    case "cheer":
    case "swapIn":
      armL[2] = -1.55 - 0.3 * sin(t * 11);
      armR[2] = 1.55 - 0.3 * sin(t * 11);
      waferL[2] -= 0.1 * sin(t * 9);
      waferR[2] += 0.14 * sin(t * 9 + 0.4);
      break;
  }

  if (split > 0) {
    const pull = smooth(split * 2.1), snap = 1 - smooth((split - 0.43) * 3.4);
    o.cream = [(1 + 1.9 * pull) * Math.max(0.02, snap), Math.max(0.015, snap * (1 - 0.42 * pull)), Math.max(0.015, snap * (1 - 0.35 * pull))];
  }
  return o;
}

const rot = new Matrix4(), pivot = new Matrix4(), STILL: Turn = [0, 0, 0], FULL: Turn = [1, 1, 1];
const parents = [-1, J.body, J.waferL, J.waferR, J.waferL, J.waferR, J.body, J.body, J.body, J.body];
const order = [J.body, J.head, J.waferL, J.waferR, J.cream, J.armL, J.armR, J.legL, J.legR, J.cape];
const follow = (a: Turn, b: Turn, soft: number): Turn => [
  a[0] + (b[0] - a[0]) * soft, a[1] + (b[1] - a[1]) * soft, a[2] + (b[2] - a[2]) * soft,
];

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const left = now.left = follow(now.left ?? STILL, target.left ?? STILL, soft);
  const right = now.right = follow(now.right ?? STILL, target.right ?? STILL, soft);
  const cream = now.cream = follow(now.cream ?? FULL, target.cream ?? FULL, soft);
  for (const i of order) {
    const turn = now[i] = follow(now[i], target[i], soft), [x, y, z] = JOINT[i];
    const offset = i === J.waferL ? left : i === J.waferR ? right : STILL;
    const b = bones[i].makeTranslation(x + offset[0], y + offset[1], z + offset[2])
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]));
    if (i === J.cream) b.multiply(rot.makeScale(...cream));
    b.multiply(pivot.makeTranslation(-x, -y, -z));
    if (parents[i] >= 0) b.premultiply(bones[parents[i]]);
  }
}
