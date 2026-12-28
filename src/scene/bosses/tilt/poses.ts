/** The shell follows the roll, while the face reacts independently to each flipper, rim and pocket. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J, JOINT, RADIUS } from "./model.ts";

type Turn = [number, number, number];
export type Arcade = { roll?: number; mask?: boolean };
export type Pose = Turn[] & { lift?: number; squash?: number; wide?: number; mask?: number };

const { PI, sin, cos } = Math;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };

export function moodOf(act: string, k = 0): MoodName {
  switch (act) {
    case "enter":
    case "ready":
    case "kick": return "proud";
    case "return": return "smug";
    case "feed": return k < .54 ? "smug" : "scared";
    case "shot":
    case "spin":
    case "toss": return "shout";
    case "rim": return k < .5 ? "scared" : "dizzy";
    case "sink": return k < .66 ? "shout" : "scared";
    case "round": return "glad";
    case "jackpot":
    case "cheer":
    case "swapIn": return k < .50 ? "shout" : "glad";
    case "dizzy":
    case "flying":
    case "squashed": return "dizzy";
    case "carried": return "scared";
    case "jailed":
    case "sorry": return "sad";
    case "turned":
    case "still": return "smug";
    default: return "glad";
  }
}

export function pulseOf(act: string, t: number, k: number): number {
  if (act === "jackpot") return Math.max(.2, .5 + .5 * sin(t * 19.0));
  if (act === "shot" || act === "rim") return Math.exp(-t * 6.4) * .77;
  if (act === "sink") return .47 * sin(PI * clamp(k));
  return 0;
}

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, arcade?: Arcade): Pose {
  const o: Pose = JOINT.map(() => [0,0,0]);
  const [shell, head, core, left, right, cape] = o;
  const roll = arcade?.roll ?? way / RADIUS;
  o.lift = .014 + .017 * fast * Math.abs(sin(roll));
  o.squash = o.wide = 1;
  o.mask = Number(arcade?.mask ?? act === "turned");
  shell[0] = roll;
  shell[2] = .12;
  head[0] = .041 * sin(time * 3.1) + .073 * fast;
  head[2] = .080 * sin(time * 2.2) + .062 * sin(roll) * fast;
  head[1] = .078 * cos(time * 1.5);
  left[2] = .10 + .15 * sin(roll * .91) * fast;
  right[2] = -.10 - .15 * sin(roll * .91 + 1.2) * fast;
  cape[0] = -.15 - .34 * fast + .072 * sin(time * 6.5);
  cape[2] = .089 * fast * sin(roll);

  switch (act) {
    case "enter": {
      const jump = sin(PI * k), settle = sin(k * PI * 3) * .17;
      head[0] += .22 * jump;
      head[2] -= .27 * jump;
      o.lift += .09 * jump;
      o.squash = 1 - .065 * settle;
      break;
    }
    case "return":
      head[1] = -.22 + .14 * sin(t * 4.2);
      head[2] = .14 * sin(t * 5.2);
      head[0] = -.11;
      break;
    case "ready":
      head[0] = -.08 + .063 * sin(t * 4.6);
      head[2] = .14 + .05 * sin(t * 2.3);
      break;
    case "feed":
      head[1] = .18 * sin(t * 5.3);
      head[0] = .21 * smooth(k);
      head[2] = -.16 * sin(PI * k);
      break;
    case "shot": {
      const ping = Math.exp(-t * 6.1);
      head[0] = -.22 * ping + .12;
      head[2] = .28 * ping * cos(t * 15);
      head[1] += .18 * ping;
      o.squash = 1 + .10 * ping;
      o.wide = 1 - .092 * ping;
      o.lift += .059 * ping;
      break;
    }
    case "rim": {
      const wobble = sin(t * 27) * Math.exp(-t * 5.4), hit = Math.exp(-t * 8.3);
      head[2] = .36 * wobble;
      head[0] = -.20 * hit;
      o.squash = 1 - .17 * hit;
      o.wide = 1 + .12 * hit;
      break;
    }
    case "sink": {
      const spin = sin(PI * smooth(k));
      head[0] = .34 * spin;
      head[2] = -.28 * spin;
      o.squash = 1 - .15 * smooth(k);
      o.wide = 1 + .075 * spin;
      break;
    }
    case "round":
      head[2] = .19 * sin(t * 7);
      head[0] = -.19;
      break;
    case "jackpot": {
      const cheer = Math.abs(sin(t * 12));
      head[0] = -.26 * cheer;
      head[2] = .21 * sin(t * 13.5);
      o.lift += .14 * cheer;
      o.squash = .96 + .111 * cheer;
      o.wide = 1.05 - .088 * cheer;
      break;
    }
    case "dizzy":
    case "squashed":
      head[2] = .35 * sin(t * 5);
      head[0] = .15 + .14 * cos(t * 5);
      head[1] = .19 * sin(t * 3.9);
      o.squash = .95 + .06 * sin(t * 6.1);
      break;
    case "carried":
    case "flying":
      head[2] = .18 * sin(t * 10.4);
      left[2] = 1.27 + .39 * sin(t * 15);
      right[2] = -1.29 + .4 * sin(t * 15);
      break;
    case "jailed":
    case "sorry":
      head[0] = .29;
      head[2] = -.20;
      left[0] = right[0] = -.30;
      o.squash = .94;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0] = right[0] = -1.21;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.05;
      break;
    case "kick": {
      const tap = sin(PI * clamp(t / .23));
      left[0] = -.51 * tap;
      right[0] = -1.81 * tap;
      o.lift += .079 * tap;
      core[0] = .102 * tap;
      break;
    }
    case "cheer":
    case "swapIn":
      left[2] = 1.16 + .38 * sin(t * 12.0);
      right[2] = -1.16 + .38 * sin(t * 12.0);
      o.lift += .10 * Math.abs(sin(t * 10));
      break;
  }
  return o;
}

const rot = new Matrix4(), pivot = new Matrix4(), axis = [0,1,2] as const;
const order = [J.body,J.shell,J.head,J.armL,J.armR,J.cape,J.mask] as const;
const follow = (old: number | undefined, next: number | undefined, soft: number, fallback: number) =>
  (old ?? fallback) + ((next ?? fallback) - (old ?? fallback)) * soft;

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const lift = now.lift = follow(now.lift,target.lift,soft,0);
  const squat = now.squash = follow(now.squash,target.squash,soft,1);
  const wide = now.wide = follow(now.wide,target.wide,soft,1);
  const mask = now.mask = follow(now.mask,target.mask,soft,0);
  for (const i of order) {
    const [x,y,z] = JOINT[i], turn = now[i], to = target[i];
    for (const a of axis) turn[a] += (to[a] - turn[a]) * (i === J.shell ? 1 : soft);
    bones[i].makeTranslation(x,y + (i === J.body ? lift + (squat - 1) * RADIUS : 0),z)
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]));
    if (i === J.body) bones[i].multiply(rot.makeScale(wide,squat,wide));
    if (i === J.mask) bones[i].multiply(rot.makeScale(Math.max(.0005,mask),Math.max(.0005,mask),Math.max(.0005,mask)));
    bones[i].multiply(pivot.makeTranslation(-x,-y,-z));
    if (i !== J.body) bones[i].premultiply(bones[i === J.mask ? J.head : J.body]);
  }
}
