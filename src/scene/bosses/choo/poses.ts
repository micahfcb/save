/** Driver wheels and their rods share one crank angle. The pilot wheels roll at their own radius. */
import { Matrix4 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { CRANK, DRIVER_R, J, JOINT, LEAD_R } from "./model.ts";

type Turn = [number, number, number];
export type Running = { rail?: number; speed?: number; sink?: number };
export type Pose = Turn[] & { rail?: number; lift?: number; squash?: number; stack?: number };

const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function moodOf(act: string, k = 0): MoodName {
  switch (act) {
    case "enter":
    case "run": return "proud";
    case "brake":
    case "back": return "scared";
    case "steam": return k < 0.56 ? "angry" : "shout";
    case "puff":
    case "spin":
    case "toss":
    case "cheer": return "shout";
    case "pillow": return k < 0.5 ? "scared" : "dizzy";
    case "dizzy":
    case "squashed":
    case "flying": return "dizzy";
    case "carried": return "scared";
    case "jailed":
    case "sorry": return "sad";
    case "kick": return "proud";
    case "turned": return "smug";
    default: return "glad";
  }
}

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, run?: Running): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, face, armL, armR, cape, stack, tie] = o, rail = run?.rail ?? (act === "back" ? -way : way);
  const stride = clamp(Math.abs(run?.speed ?? fast * 5) / 5), chug = sin(rail * 6.2);
  o.rail = rail;
  o.lift = 0.008 + 0.020 * stride * Math.abs(chug);
  o.squash = 1;
  o.stack = 1;
  body[0] = 0.014 * chug * stride;
  body[2] = 0.015 * sin(rail * 4.2) * stride;
  face[0] = 0.018 * sin(time * 2.2);
  face[2] = 0.025 * sin(time * 3.2);
  armL[2] = 0.12;
  armR[2] = -0.13;
  tie[2] = 0.088 * sin(time * (3.1 + 8 * stride)) * (0.23 + stride);
  cape[0] = -0.24 - 0.43 * stride + 0.071 * sin(time * 6.8);
  cape[2] = -0.077 * sin(time * 5.1) * stride;

  switch (act) {
    case "enter": {
      const greeting = sin(PI * k);
      face[1] = 0.13 * greeting;
      armL[2] = 0.84 * greeting + 0.13 * sin(t * 21);
      armL[0] = -1.11 * greeting;
      tie[2] += 0.18 * greeting;
      break;
    }
    case "brake": {
      const lean = (1 - smooth(t * 2.8)) * (0.87 + 0.13 * sin(t * 25));
      body[0] = 0.17 * lean;
      face[0] = -0.17 * lean;
      o.squash = 1 - 0.075 * lean;
      armL[0] = armR[0] = -1.23 * lean;
      armL[2] = 0.55 * lean;
      armR[2] = -0.55 * lean;
      tie[0] = -0.91 * lean;
      break;
    }
    case "back":
      face[1] = -0.36 + 0.12 * sin(t * 3.8);
      face[2] = 0.12;
      body[0] -= 0.024;
      armR[2] = -0.57 - 0.26 * sin(t * 8.8);
      break;
    case "steam": {
      const pressure = smooth(k), rattle = sin(t * (21 + 20 * pressure)) * pressure;
      o.stack = 1 + pressure * 0.070;
      body[2] = 0.034 * rattle;
      face[2] = -0.13 * pressure;
      face[0] = 0.097 * pressure;
      armL[0] = armR[0] = -0.79 * pressure;
      armL[2] = 0.52 * pressure;
      armR[2] = -0.52 * pressure;
      stack[2] = 0.055 * rattle;
      tie[2] += 0.12 * rattle;
      break;
    }
    case "puff": {
      const jet = Math.exp(-t * 5.0), recoil = sin(k * 2 * PI);
      body[0] = -0.14 * jet;
      face[0] = 0.17 * jet;
      o.stack = 1 + 0.44 * jet;
      stack[0] = -0.18 * jet;
      tie[0] = 0.22 * recoil;
      armL[2] = 1.2 * jet;
      armR[2] = -1.2 * jet;
      break;
    }
    case "pillow": {
      const sink = clamp(run?.sink ?? sin(PI * k)), bob = sin(PI * 2 * k);
      o.squash = 1 - 0.16 * sink;
      o.lift = 0.07 * Math.max(0, -bob) - 0.018 * sink;
      body[0] = 0.22 * bob;
      body[2] = 0.062 * sink;
      face[0] = -0.23 * sink;
      face[2] = -0.14 * sink;
      stack[0] = 0.22 * sink;
      armL[0] = armR[0] = -1.35 * sink;
      armL[2] = 0.74 * sink;
      armR[2] = -0.74 * sink;
      tie[0] = -0.53 * sink;
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.13 * sin(t * 4.3);
      body[0] = 0.06 * cos(t * 4.3);
      o.lift = 0.04 * Math.abs(sin(t * 4.3));
      face[2] = 0.185 * sin(t * 4.3 + 1.7);
      face[0] = 0.11 + 0.11 * cos(t * 4.3);
      armL[2] = 0.59;
      armR[2] = -0.59;
      break;
    case "carried":
    case "flying":
      body[2] = 0.12 * sin(t * 10.2);
      face[0] = -0.15;
      face[2] = 0.16 * sin(t * 11.2);
      armL[2] = 1.19 + 0.37 * sin(t * 16);
      armR[2] = -1.19 + 0.37 * sin(t * 16);
      break;
    case "jailed":
    case "sorry":
      face[0] = 0.19;
      face[2] = -0.12;
      body[0] = 0.04;
      stack[0] = 0.13;
      armL[0] = armR[0] = -0.57;
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0] = armR[0] = -1.56;
      break;
    case "carry":
    case "catchAndSlam":
      armL[0] = armR[0] = -2.43;
      break;
    case "kick": {
      const tap = sin(PI * clamp(t / 0.23));
      body[0] = 0.13 * tap;
      o.lift += 0.079 * tap;
      armL[0] = -1.18 * tap;
      armR[0] = -0.59 * tap;
      break;
    }
    case "cheer":
    case "swapIn":
      armL[0] = armR[0] = -1.07;
      armL[2] = 1.28 + 0.28 * sin(t * 12);
      armR[2] = -1.28 + 0.28 * sin(t * 12);
      body[2] = -0.075 * sin(t * 8);
      o.lift = 0.085 * Math.abs(sin(t * 8));
      break;
  }
  return o;
}

const rot = new Matrix4(), pivot = new Matrix4();
const wheels = [J.driveL1, J.driveL2, J.leadL, J.driveR1, J.driveR2, J.leadR];

/** Call after bend, or on intervening render frames with interpolated rail distance. */
export function rollWheels(bones: Matrix4[], rail: number): void {
  for (const i of wheels) {
    const [x, y, z] = JOINT[i], radius = i === J.leadL || i === J.leadR ? LEAD_R : DRIVER_R;
    const angle = rail / radius + (x < 0 ? PI / 2 : 0);
    bones[i].makeTranslation(x, y, z).multiply(rot.makeRotationX(angle))
      .multiply(pivot.makeTranslation(-x, -y, -z)).premultiply(bones[J.body]);
  }
  for (const i of [J.rodL, J.rodR]) {
    const phase = rail / DRIVER_R + (i === J.rodR ? PI / 2 : 0);
    bones[i].makeTranslation(0, CRANK * (cos(phase) - 1), CRANK * sin(phase)).premultiply(bones[J.body]);
  }
}

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const lift = now.lift = (now.lift ?? 0) + ((target.lift ?? 0) - (now.lift ?? 0)) * soft;
  const squash = now.squash = (now.squash ?? 1) + ((target.squash ?? 1) - (now.squash ?? 1)) * soft;
  const stack = now.stack = (now.stack ?? 1) + ((target.stack ?? 1) - (now.stack ?? 1)) * soft;
  for (const i of [J.body, J.head, J.armL, J.armR, J.cape, J.stack, J.tie]) {
    const turn = now[i], to = target[i], [x, y, z] = JOINT[i];
    for (const a of [0, 1, 2]) turn[a] += (to[a] - turn[a]) * soft;
    const b = bones[i].makeTranslation(x, y + (i === J.body ? lift : 0), z)
      .multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]));
    if (i === J.body) b.multiply(rot.makeScale(1 + (1 - squash) * 0.21, squash, 1 + (1 - squash) * 0.12));
    if (i === J.stack) b.multiply(rot.makeScale(1 / Math.sqrt(stack), stack, 1 / Math.sqrt(stack)));
    b.multiply(pivot.makeTranslation(-x, -y, -z));
    if (i !== J.body) b.premultiply(bones[i === J.tie ? J.head : J.body]);
  }
  rollWheels(bones, target.rail ?? 0);
}
