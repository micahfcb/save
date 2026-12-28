/** Eight feet rise in alternating groups as the captain moves sideways. */
import { Matrix4, Quaternion, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import type { MoodName } from "../../bricks/face.ts";
import { J, JOINT, LEGS } from "./model.ts";

type Turn = [number, number, number];
export type Scuttle = { /** Travel in local X; zero for a hero walking forward. */ side?: number };
export type Pose = Turn[] & { phase?: number; stride?: number; side?: number; tuck?: number; lift?: number };

const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function moodOf(act: string, k = 0): MoodName {
  switch (act) {
    case "enter": return "proud";
    case "pace":
    case "move": return "smug";
    case "warn": return "angry";
    case "swing": return "shout";
    case "laugh": return k < 0.75 ? "shout" : "proud";
    case "sneeze": return k < 0.2 ? "scared" : "shout";
    case "found":
    case "carried": return "scared";
    case "dizzy":
    case "squashed":
    case "flying": return "dizzy";
    case "jailed":
    case "sorry": return "sad";
    case "scuttle":
    case "turned": return "smug";
    case "pinch":
    case "spin":
    case "toss": return "shout";
    case "kick":
    case "cheer": return "proud";
    default: return "glad";
  }
}

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, gait?: Scuttle): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, jawL, jawR, toy, cape, hat] = o;
  const marching = act === "pace" || act === "move" || act === "scuttle";
  const sign = Math.max(-1, Math.min(1, gait?.side ?? (marching ? 1 : 0)));
  const pace = act === "scuttle" ? 1 : act === "move" ? Math.max(fast, sin(PI * k)) : fast;
  const phase = way * 6.4, step = sin(phase), breath = sin(time * 2.85);
  o.phase = phase;
  o.stride = clamp(pace);
  o.side = sign;
  o.tuck = 0;
  o.lift = 0.048 * Math.abs(step) * pace;
  body[0] = 0.045 * pace * (1 - Math.abs(sign));
  body[2] = -0.047 * sign * pace + 0.058 * step * pace;
  head[2] = -0.066 * step * pace + 0.058 * breath;
  head[1] = 0.056 * sin(time * 1.5);
  left[0] = -0.17 + 0.09 * step * pace;
  right[0] = -0.11 - 0.16 * step * pace;
  left[2] = -0.041 - 0.08 * breath;
  right[2] = 0.053 + 0.058 * breath;
  jawL[2] = -0.153;
  jawR[2] = 0.36 + 0.088 * breath;
  toy[2] = -0.28 + 0.058 * step * pace;
  cape[0] = -0.18 - 0.39 * pace + 0.05 * sin(time * 6);
  cape[2] = -0.16 * sign * pace;
  hat[2] = -0.028 * breath - 0.06 * step * pace;

  switch (act) {
    case "enter": {
      const bow = sin(k * PI);
      body[0] = 0.13 * bow;
      head[0] = 0.19 * bow;
      head[2] = -0.13 * bow;
      left[2] = -0.33 * bow;
      right[2] = -0.35 * bow;
      right[0] = -0.48 * bow;
      jawR[2] = 0.43 + 0.12 * sin(t * 15);
      toy[2] = -0.52 * bow - 0.24;
      hat[0] = 0.05 * bow;
      break;
    }
    case "move":
      head[1] += 0.24 * sign * smooth(k * 1.8);
      body[1] = 0.17 * sign * sin(k * PI);
      left[0] = -0.42;
      right[0] = -0.6;
      jawR[2] = 0.52;
      toy[2] = -0.43;
      break;
    case "warn": {
      const ready = smooth(k), buzz = sin(t * 25) * ready;
      o.stride *= 1 - ready;
      body[0] = -0.095 * ready;
      body[1] = -0.24 * ready;
      head[1] = 0.24 * ready;
      head[2] = -0.05 + 0.047 * buzz;
      left[0] = -0.72 * ready;
      left[1] = -0.47 * ready;
      left[2] = 0.21 * ready;
      right[0] = -0.42 * ready;
      jawR[2] = 0.29 + 0.19 * ready;
      toy[0] = -0.50 * ready;
      toy[2] = -0.54 * ready - 0.20;
      break;
    }
    case "swing": {
      const sweep = smooth(k * 2.7), ease = smooth((k - 0.48) * 1.93);
      const hit = sin(clamp(k * 1.33) * PI);
      body[1] = -0.26 + 0.79 * sweep - 0.42 * ease;
      body[0] = 0.16 * hit;
      head[1] = -0.23 * sweep;
      left[0] = -0.68 + 0.19 * sweep;
      left[1] = -0.47 + 1.57 * sweep - 0.69 * ease;
      left[2] = -0.80 * hit;
      right[2] = -0.44 * hit;
      jawR[2] = 0.15 + hit * 0.51;
      toy[0] = -0.44 + 0.31 * hit;
      toy[2] = -0.76 + 1.74 * sweep - 0.89 * ease;
      hat[2] = -0.24 * hit;
      break;
    }
    case "laugh": {
      const snort = sin(t * 23);
      body[0] = -0.18 + 0.075 * snort;
      head[0] = -0.16 + 0.05 * snort;
      o.lift = 0.04 + Math.abs(snort) * 0.08;
      right[0] = -0.75;
      right[2] = -0.18;
      jawR[2] = 0.36 + 0.33 * snort;
      toy[2] = -0.28 - 0.18 * snort;
      hat[0] = -0.13 + 0.11 * snort;
      break;
    }
    case "sneeze": {
      const spring = sin(PI * clamp(k * 1.75)), gust = smooth(k * 3.5);
      body[0] = -0.23 * spring + 0.29 * gust;
      head[0] = -0.42 * spring + 0.22 * gust;
      left[2] = -1.22 * spring;
      right[2] = 1.20 * spring;
      jawR[2] = 0.46 * (1 + spring);
      hat[0] = 0.43 * gust;
      o.lift = 0.15 * spring;
      o.tuck = -0.21 * spring;
      break;
    }
    case "found": {
      const pop = sin(PI * k), worry = sin(t * 18);
      head[0] = 0.19 + 0.13 * pop;
      head[2] = 0.22 * worry;
      body[0] = 0.11 + 0.11 * pop;
      o.tuck = 0.47 * pop;
      o.lift = 0.035 + 0.14 * pop;
      left[0] = -0.70 * pop;
      right[0] = -1.32 * pop;
      jawR[2] = 0.52 * pop;
      toy[2] = -0.35 + 0.35 * worry;
      hat[2] = -0.16 * worry;
      break;
    }
    case "dizzy":
    case "squashed": {
      const weave = sin(t * 4.6);
      body[2] = 0.19 * weave;
      head[2] = -0.29 * weave;
      head[0] = 0.22 + 0.08 * cos(t * 4.6);
      left[2] = -0.32 - 0.21 * weave;
      right[2] = 0.37 - 0.24 * weave;
      toy[2] = -0.50 - 0.28 * weave;
      hat[2] = 0.19 - 0.17 * weave;
      o.tuck = 0.24;
      break;
    }
    case "carried":
    case "flying":
      body[2] = 0.20 * sin(t * 9.3);
      left[2] = -1.09 - 0.35 * sin(t * 15);
      right[2] = 1.09 - 0.35 * sin(t * 15);
      jawR[2] = 0.76;
      o.tuck = 0.46 + 0.48 * sin(t * 15);
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.27;
      head[2] = -0.13;
      left[0] = 0.21;
      right[0] = 0.33;
      toy[2] = -0.91;
      hat[0] = 0.12;
      o.tuck = 0.37;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0] = right[0] = -0.86;
      jawR[2] = 0.46;
      toy[2] = -0.78;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -1.52;
      jawR[2] = 0.22;
      break;
    case "kick": {
      const flick = sin(PI * clamp(t / 0.23));
      right[0] = 1.08 * flick;
      right[1] = 0.77 * flick;
      head[2] -= 0.13 * flick;
      o.lift += 0.058 * flick;
      break;
    }
    case "pinch": {
      const click = sin(PI * smooth(k * 1.33));
      left[1] = -0.34 * click;
      right[1] = 0.34 * click;
      jawL[2] = -0.46 + 0.67 * click;
      jawR[2] = 0.46 - 0.67 * click;
      o.tuck = -0.20 * click;
      o.lift = 0.073 * click;
      break;
    }
    case "scuttle":
      left[2] = -0.28;
      right[2] = 0.28;
      jawL[2] = -0.21 + 0.13 * step;
      jawR[2] = 0.21 - 0.13 * step;
      break;
    case "cheer":
    case "swapIn":
      left[0] = -0.61;
      right[0] = -0.85;
      left[2] = 0.37;
      right[2] = -0.48 - 0.22 * sin(t * 13);
      toy[2] = -0.35;
      o.lift = 0.11 * Math.abs(sin(t * 8));
      break;
  }
  return o;
}

const rot = new Matrix4(), pivot = new Matrix4(), unit = new Vector3(0, 1, 0);
const get = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), stray = new Vector3();
const q = new Quaternion(), rest = new Quaternion(), parent = [-1, J.body, J.body, J.body, J.armL, J.armR, J.armL, J.body, J.head];

function fit(out: Matrix4, p: V3, next: V3, from: Vector3, to: Vector3): void {
  const dir = get.set(...next).sub(stray.set(...p)), length = dir.length();
  rest.setFromUnitVectors(unit, dir.normalize()).invert();
  const delta = get.copy(to).sub(from), span = delta.length();
  q.setFromUnitVectors(unit, delta.normalize());
  out.makeTranslation(from.x, from.y, from.z).multiply(rot.makeRotationFromQuaternion(q))
    .multiply(rot.makeScale(1, span / length, 1)).multiply(rot.makeRotationFromQuaternion(rest)).multiply(pivot.makeTranslation(-p[0], -p[1], -p[2]));
}

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  now.lift = (now.lift ?? 0) + ((target.lift ?? 0) - (now.lift ?? 0)) * soft;
  for (let i = 0; i < parent.length; i++) {
    const turn = now[i], targetTurn = target[i], [x, y, z] = JOINT[i];
    for (const j of [0, 1, 2]) turn[j] += (targetTurn[j] - turn[j]) * soft;
    bones[i].makeTranslation(x, y + (i === J.body ? now.lift : 0), z)
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    if (parent[i] >= 0) bones[i].premultiply(bones[parent[i]]);
  }
  const phase = target.phase ?? 0, stride = target.stride ?? 0, side = target.side ?? 0, tuck = target.tuck ?? 0;
  for (const leg of LEGS) {
    const crank = phase + ((leg.i % 2 === 0) === (leg.side > 0) ? PI : 0), lead = cos(crank), swing = Math.max(0, sin(crank));
    const dx = side * 0.21 * lead * stride - leg.side * 0.24 * tuck;
    const dz = (1 - Math.abs(side)) * 0.21 * lead * stride;
    a.set(...leg.hip).applyMatrix4(bones[J.body]);
    c.set(leg.foot[0] + dx, leg.foot[1] + 0.19 * swing * stride + 0.13 * Math.max(0, tuck), leg.foot[2] + dz);
    b.set(...leg.knee).applyMatrix4(bones[J.body]).add(stray.set(dx * 0.56, 0.07 * swing * stride, dz * 0.45));
    fit(bones[leg.upper], leg.hip, leg.knee, a, b);
    fit(bones[leg.lower], leg.knee, leg.foot, b, c);
  }
}
