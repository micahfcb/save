/** The pen draws with a tilt of its barrel. The arms balance against the tip and mark the beat. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, footL, footR, cape] = o;
  const step = sin(way * 4.5) * fast;
  body[0] = 0.09 * fast + 0.025 * sin(time * 3.6);
  body[2] = 0.12 * step;
  head[2] = -body[2] * 0.75 + 0.034 * sin(time * 2.1);
  left[0] = -0.75 * step;
  right[0] = 0.75 * step;
  left[2] = 0.18;
  right[2] = -0.18;
  footL[0] = 0.71 * step;
  footR[0] = -0.71 * step;
  cape[0] = -0.15 - fast * 0.5 + 0.08 * cos(time * 7);
  cape[2] = 0.14 * step;

  switch (act) {
    case "enter": {
      const arc = sin(PI * k);
      body[2] = -0.46 * arc;
      head[1] = 0.46 * arc;
      left[2] = 1.38 * arc + 0.2;
      right[0] = -0.6 * arc;
      footL[0] = 0.45 * arc;
      footR[0] = -0.38 * arc;
      break;
    }
    case "draw": {
      const trace = sin(t * 5.5), sweep = cos(t * 5.5);
      body[0] = 0.2 + 0.10 * sweep;
      body[2] += 0.11 * trace;
      head[0] = -0.13 + 0.07 * sweep;
      head[1] = 0.12 * trace;
      left[2] = 0.5 + 0.33 * trace;
      left[0] += -0.52 + 0.33 * sweep;
      right[2] = -0.48;
      break;
    }
    case "strike": {
      const stretch = clamp(t / 0.38), drop = clamp((k - 0.76) / 0.17);
      body[0] = -0.24 * stretch + 0.69 * drop;
      head[0] = -0.1 * stretch - 0.25 * drop;
      left[2] = 2.5 * stretch - 1.5 * drop;
      right[2] = -2.5 * stretch + 1.5 * drop;
      left[0] = right[0] = -0.5 * stretch - 0.61 * drop;
      footL[0] = -0.3 * drop;
      footR[0] = -0.3 * drop;
      break;
    }
    case "cast": {
      const flail = sin(t * 25) * sin(PI * k);
      body[0] = -0.34 * sin(PI * k);
      body[2] = 0.22 * flail;
      head[2] = -0.22 * flail;
      left[2] = 0.78 + 0.73 * flail;
      right[2] = -0.78 + 0.73 * flail;
      left[0] = -0.55 - 0.44 * flail;
      right[0] = -0.55 + 0.44 * flail;
      footL[0] = 0.4 * flail;
      footR[0] = -0.4 * flail;
      break;
    }
    case "stuck": {
      const wobble = sin(t * 7.7);
      body[0] = -0.15;
      body[2] = -0.11 + 0.08 * wobble;
      head[0] = 0.24;
      head[1] = 0.42 * sin(t * 4.2);
      left[2] = 1.30 + 0.28 * wobble;
      right[2] = -1.30 + 0.28 * wobble;
      left[0] = -0.80 - 0.22 * wobble;
      right[0] = -0.80 + 0.22 * wobble;
      break;
    }
    case "free":
    case "cheer": {
      const swing = act === "free" ? sin(PI * k) : sin(t * 8) * 0.2 + 0.8;
      body[0] = -0.18 * swing;
      left[2] = 0.25 + 2.2 * swing;
      right[2] = -left[2];
      footL[0] = -0.23 * swing;
      footR[0] = 0.23 * swing;
      break;
    }
    case "hurt": {
      const jolt = sin(PI * clamp(k * 1.15));
      body[0] = -0.68 * jolt;
      body[2] = 0.32 * jolt;
      head[2] = -0.36 * jolt;
      left[0] = right[0] = -0.9 * jolt;
      left[2] = 0.9 * jolt;
      right[2] = -1.2 * jolt;
      footL[0] = -0.4 * jolt;
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.3 * sin(t * 4);
      head[0] = 0.19 + 0.20 * cos(t * 4);
      head[2] = 0.32 * sin(t * 4 + 1.4);
      left[2] = 0.67;
      right[2] = -0.67;
      break;
    case "carried":
    case "flying":
      body[2] = 0.16 * sin(t * 7);
      left[2] = 1.1 + 0.25 * sin(t * 17);
      right[2] = -1.1 + 0.25 * sin(t * 17);
      right[0] = 0.64 * sin(t * 12);
      left[0] = -right[0];
      break;
    case "jailed":
    case "sorry":
      head[0] = 0.30;
      body[0] = 0.12;
      left[0] = right[0] = -0.7;
      left[2] = -0.27;
      right[2] = 0.27;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0] = right[0] = -1.75;
      left[2] = right[2] = 0;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.85;
      left[2] = 0.15;
      right[2] = -0.15;
      break;
    case "kick": {
      const arc = sin(PI * clamp(t / 0.24));
      footR[0] = -1.45 * arc;
      body[0] = -0.14 * arc;
      left[0] = -0.8 * arc;
      right[0] = 0.6 * arc;
      break;
    }
    case "inkShot": {
      const flick = clamp(t / 0.19);
      body[2] = -0.30 + 0.42 * flick;
      body[0] = -0.12 + 0.3 * flick;
      head[0] = -0.13 * flick;
      left[0] = -0.5;
      left[2] = 0.65;
      right[0] = 0.5 - 1.98 * flick;
      right[2] = -1.45 + 0.95 * flick;
      cape[0] = -0.74;
      break;
    }
  }
  return o;
}

const rotate = new Matrix4(), pivot = new Matrix4();

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z)
      .multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2]))
      .multiply(rotate.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    if (i === J.mask) bones[i].premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) bones[i].premultiply(bones[J.body]);
  });
}
