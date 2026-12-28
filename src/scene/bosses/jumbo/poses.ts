/** Jumbo banks around his belly. Flaps lower, wheels fold into their bays and engine fans keep turning. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][] & { gear?: number };
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, bank = 0): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, flapL, flapR, cape] = o;
  const sleepy = sin(time * 2.1), waddle = sin(way * 3.7) * fast;
  let down = 1, fan = 10.4, wheel = way / 0.217;
  body[0] = 0.015 * sleepy;
  body[2] = bank + 0.033 * waddle;
  head[0] = 0.038 * sin(time * 2.2);
  left[2] = 0.029 * sleepy;
  right[2] = -0.029 * sleepy;
  cape[0] = -0.10 - 0.40 * fast;
  cape[2] = 0.16 * sin(time * 7.3) * fast;

  switch (act) {
    case "enter":
    case "loop":
    case "still": {
      const yawn = sin(t * 1.5 + 0.7);
      down = 0;
      body[0] = -0.013 + 0.049 * yawn;
      body[2] = bank + 0.035 * yawn;
      head[0] = 0.09 * yawn;
      left[2] = 0.069 * yawn;
      right[2] = 0.069 * yawn - 0.03;
      break;
    }
    case "aim": {
      const lean = smooth(t * 2.5), quiver = sin(t * 19) * lean;
      down = 0;
      fan = 14.8;
      body[0] = -0.105 * lean;
      body[2] = bank + 0.038 * quiver;
      head[0] = -0.074 * lean;
      head[2] = 0.027 * quiver;
      left[2] = 0.075 * lean;
      right[2] = -0.075 * lean;
      break;
    }
    case "gust": {
      const wind = sin(PI * clamp(0.15 + 0.85 * k));
      down = 0;
      fan = 24;
      body[0] = 0.18 * wind;
      body[2] = bank + 0.067 * sin(t * 29) * wind;
      head[0] = -0.071 * wind;
      left[2] = 0.18 * wind;
      right[2] = -0.18 * wind;
      break;
    }
    case "approach":
      down = smooth((k - 0.10) / 0.73);
      body[0] = 0.105 * (1 - 0.65 * k);
      body[2] = bank;
      flapL[0] = flapR[0] = -0.32 * down;
      fan = 17;
      break;
    case "land":
      body[0] = 0.10 * (1 - k) - 0.14 * sin(PI * k);
      body[2] = bank;
      flapL[0] = flapR[0] = -0.40 - 0.16 * smooth((k - 0.65) / 0.35);
      fan = 18;
      break;
    case "taxi": {
      const touch = sin(t * 24) * Math.exp(-t * 6);
      body[0] = -0.024 * touch;
      body[2] = bank + 0.012 * touch;
      head[0] = 0.095 * touch;
      flapL[0] = flapR[0] = -0.56 * (1 - smooth(k));
      fan = 14;
      break;
    }
    case "takeoff": {
      const rise = sin(PI * clamp(k));
      down = 1 - smooth((k - 0.27) / 0.53);
      body[0] = -0.235 * rise;
      body[2] = bank;
      flapL[0] = flapR[0] = -0.24 * rise;
      fan = 23;
      break;
    }
    case "dizzy":
    case "squashed":
      body[0] = 0.036 * sin(t * 4.3);
      body[2] = 0.14 * sin(t * 5.3);
      head[0] = 0.16 + 0.09 * sin(t * 4.3 + 0.73);
      head[2] = -0.25 * sin(t * 5.3 + 1.9);
      left[2] = -0.16 + 0.076 * sin(t * 9);
      right[2] = 0.16 - 0.076 * sin(t * 9);
      fan = 4;
      break;
    case "carried":
    case "flying":
      down = 0;
      body[2] = 0.15 * sin(t * 7);
      left[2] = 0.31 + 0.26 * sin(t * 12);
      right[2] = -0.31 + 0.26 * sin(t * 12);
      fan = 12;
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.21;
      head[2] = -0.12;
      flapL[0] = flapR[0] = -0.28;
      fan = 3;
      break;
    case "grab":
    case "carry":
    case "spin":
    case "toss":
    case "catchAndSlam":
      left[2] = -0.23;
      right[2] = 0.23;
      head[0] = -0.09;
      break;
    case "kick":
    case "suitcase": {
      const pull = sin(PI * clamp(t / 0.31));
      body[0] = -0.10 * pull;
      body[2] = 0.10 * pull;
      left[2] = 0.12 * pull;
      right[2] = -0.19 * pull;
      head[0] = 0.08 * pull;
      fan = 15;
      break;
    }
    case "cheer":
    case "swapIn":
      body[0] = -0.08;
      body[2] = 0.13 * sin(t * 9.2);
      left[2] = 0.20;
      right[2] = -0.20;
      break;
  }

  o.gear = down;
  const tuck = 1 - down;
  o[J.gearL][2] = -1.58 * tuck;
  o[J.gearR][2] = 1.58 * tuck;
  o[J.noseGear][0] = 1.56 * tuck;
  wheel *= down;
  o[J.wheelL][0] = o[J.wheelR][0] = wheel;
  o[J.noseWheel][0] = wheel * (0.217 / 0.178);
  o[J.fanL][2] = t * fan + time * 7;
  o[J.fanR][2] = -o[J.fanL][2];
  return o;
}

const rotate = new Matrix4(), pivot = new Matrix4();
const PARENTS = [
  -1, J.body, J.body, J.body, J.wingL, J.wingR, J.body, J.head,
  J.body, J.body, J.body, J.gearL, J.gearR, J.noseGear, J.wingL, J.wingR,
] as const;

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  const gear = target.gear ?? 1;
  const previous = now.gear ?? gear;
  now.gear = previous + (gear - previous) * soft;
  const tucked = 1 - now.gear;
  now.forEach((turn, i) => {
    const follow = i >= J.wheelL ? 1 : soft;
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * follow;
    const [x, y, z] = JOINT[i], lift = i >= J.gearL && i <= J.noseGear ? tucked * 0.115 : 0;
    bones[i].makeTranslation(x, y + lift, z)
      .multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2]))
      .multiply(rotate.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    const parent = PARENTS[i];
    if (parent >= 0) bones[i].premultiply(bones[parent]);
  });
}
