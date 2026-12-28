/** Soft head, jaw and tail follow-through for the sewn crocodile. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
export type ZipPose = { closed?: number; side?: number };
const { sin, cos, PI } = Math;
const BALANCE = [null, J.body, J.body, J.body, null, null, J.body, J.head, J.body, J.tail, J.body] as const;

export const moods: Record<string, MoodName> = {
  enter: "proud", ready: "smug", still: "smug", peek: "smug",
  zip: "scared", jam: "scared",
  reopen: "shout",
  sealed: "sad", warn: "angry", nip: "shout", kick: "proud",
  spin: "shout", toss: "shout", swapIn: "shout", cheer: "glad",
  dizzy: "dizzy", squashed: "dizzy", carried: "scared", flying: "dizzy",
  turned: "smug", jailed: "sad", sorry: "sad",
};

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, zip: ZipPose = {}): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, armL, armR, legL, legR, cape, jaw, tail, tailTip, pull] = o;
  const stride = way * 3.7, swing = sin(stride) * fast, breath = sin(time * 2.4);
  const closed = zip.closed ?? 0, side = zip.side || 1;
  body[0] = 0.012 * breath + 0.125 * fast;
  body[2] = 0.059 * swing;
  head[0] = -0.04 + 0.035 * sin(stride + 0.6) * fast - body[0] * 0.53;
  head[1] = 0.086 * sin(time * 1.2);
  head[2] = 0.04 + 0.035 * sin(time * 2.8) - body[2] * 0.55;
  armL[0] = -0.14 - 0.68 * swing;
  armR[0] = -0.14 + 0.68 * swing;
  armL[2] = 0.085;
  armR[2] = -0.085;
  legL[0] = 0.75 * swing;
  legR[0] = -0.75 * swing;
  cape[0] = 0.09 + 0.57 * fast + 0.08 * sin(time * 9);
  cape[2] = 0.11 * sin(time * 5);
  jaw[0] = 0.105 + 0.041 * sin(time * 3.1);
  tail[1] = 0.19 * sin(time * 3.7 - 0.7) + 0.22 * swing;
  tailTip[1] = 0.32 * sin(time * 3.7 - 1.5) + 0.21 * sin(stride - 0.85) * fast;
  pull[0] = 0.08 * breath + 0.19 * cos(stride) * fast;

  switch (act) {
    case "enter":
    case "cheer":
      armL[2] = 1.72 + 0.33 * sin(time * 9);
      armR[2] = -1.18;
      body[0] = -0.075;
      head[2] = 0.16;
      jaw[0] = 0.235;
      break;
    case "zip":
    case "peek":
      head[1] = side * (0.15 + 0.25 * closed);
      head[2] = side * (0.09 + 0.11 * closed);
      head[0] = 0.19 + 0.1 * closed;
      body[2] = -0.085 * side * closed;
      armL[0] = -0.56;
      armR[0] = -0.53;
      jaw[0] = 0.08 + 0.14 * closed;
      break;
    case "jam":
      body[2] = 0.08 * sin(t * 29);
      head[0] = 0.29 + 0.07 * sin(t * 23);
      head[2] = -0.16 * side + 0.075 * sin(t * 27 + 1);
      head[1] = 0.21 * side;
      jaw[0] = 0.25 + 0.11 * sin(t * 24);
      armL[2] = 0.68 + 0.18 * sin(t * 21);
      armR[2] = -0.55 - 0.18 * sin(t * 23 + 0.5);
      pull[0] = 0.3 * sin(t * 31);
      tail[1] *= 1.5;
      tailTip[1] *= 1.5;
      break;
    case "reopen":
      body[0] = -0.115 * sin(PI * Math.min(1, k + 0.12));
      head[0] = 0.12 + 0.125 * sin(t * 12);
      jaw[0] = 0.39 + 0.09 * sin(t * 11);
      armL[2] = 1.32;
      armR[2] = -1.32;
      tail[0] = -0.16;
      break;
    case "sealed":
      body[0] = 0.07;
      head[0] = 0.34;
      head[2] = side * 0.13;
      jaw[0] = 0.02;
      armL[0] = -0.65;
      armR[0] = -0.65;
      break;
    case "warn":
    case "nip":
      body[0] = Math.sin(k * PI) * -0.12;
      head[0] = -0.17 + 0.38 * k;
      jaw[0] = 0.26 + 0.21 * sin(k * PI);
      armL[2] = 0.55;
      armR[2] = -0.55;
      break;
    case "dizzy":
    case "squashed":
    case "carried":
    case "flying":
      body[2] = 0.14 * sin(t * 5);
      head[2] = 0.25 + 0.19 * sin(t * 4.3 + 0.7);
      head[0] = 0.12 + 0.18 * cos(t * 4.3);
      jaw[0] = 0.32 + 0.07 * sin(t * 7);
      armL[2] = 0.52 + 0.15 * sin(t * 7 + 0.3);
      armR[2] = -0.42 - 0.13 * cos(t * 7);
      tail[1] *= 0.48;
      tailTip[1] *= 0.56;
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.29;
      head[2] = -0.11;
      armL[0] = armR[0] = -0.67;
      jaw[0] = 0.035;
      break;
    case "turned":
      head[0] = -0.13;
      head[2] = -0.16;
      jaw[0] = 0.07;
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0] = armR[0] = -1.6;
      tailTip[1] += 0.4 * sin(t * 21);
      break;
    case "carry":
    case "catchAndSlam":
      armL[0] = armR[0] = -2.62;
      head[0] = -0.16;
      break;
    case "kick":
      legR[0] = -1.26 * sin(Math.min(1, t / 0.22) * PI);
      body[0] = -0.17;
      armL[0] = -0.53;
      armR[0] = 0.46;
      break;
  }
  return o;
}

const turn = new Matrix4(), offset = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((angles, i) => {
    for (const a of [0, 1, 2]) angles[a] += (to[i][a] - angles[a]) * soft;
    const [x, y, z] = JOINT[i], [pitch, yaw, roll] = angles, parent = BALANCE[i];
    bones[i].makeTranslation(x, y, z).multiply(turn.makeRotationY(yaw)).multiply(turn.makeRotationZ(roll))
      .multiply(turn.makeRotationX(pitch)).multiply(offset.makeTranslation(-x, -y, -z));
    if (parent !== null) bones[i].premultiply(bones[parent]);
  });
}
