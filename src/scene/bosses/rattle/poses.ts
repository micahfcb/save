/** Flipper strokes turn around the shoulders. The tail drives each swim and folds when the net catches it. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, tail, dorsal, cape] = o;
  const cycle = time * (3.4 + fast * 1.8) + way * 2.2;
  const stroke = sin(cycle);
  body[0] = 0.024 * cos(time * 4.2);
  body[1] = 0.09 * stroke * (0.45 + fast * 0.55);
  body[2] = 0.10 * sin(cycle + 0.7) * fast;
  head[1] = -body[1] * 0.3;
  left[2] = -0.15 + 0.19 * stroke;
  right[2] = 0.15 + 0.19 * stroke;
  left[1] = 0.12 + 0.10 * cos(cycle);
  right[1] = -0.12 - 0.10 * cos(cycle);
  tail[1] = -stroke * (0.37 + 0.22 * fast);
  dorsal[2] = -0.06 * stroke;
  cape[0] = -0.13 - fast * 0.3;
  cape[2] = 0.15 * sin(cycle + 1.1);

  switch (act) {
    case "enter": {
      const pass = sin(PI * k);
      body[0] = 0.22 - 0.41 * k;
      body[2] = 0.42 * pass;
      head[0] = -0.15;
      tail[1] *= 1.3;
      left[2] += 0.36 * pass;
      break;
    }
    case "listen": {
      const twitch = sin(t * 16) * (1 - clamp(t * 0.6));
      body[0] = -0.10;
      body[2] = 0.21 + 0.04 * twitch;
      head[2] = -0.12;
      head[1] = 0.09 * twitch;
      left[1] = 0.52;
      right[2] = 0.42;
      tail[1] *= 0.5;
      break;
    }
    case "follow":
      body[0] = -0.06 + 0.045 * cos(cycle);
      tail[1] = -0.68 * stroke;
      left[1] = 0.24 + 0.12 * cos(cycle);
      right[1] = -left[1];
      break;
    case "thread": {
      const tuck = sin(PI * (0.12 + 0.73 * k));
      body[1] = 0;
      body[0] = -0.05;
      body[2] = 0.04 * stroke;
      left[1] = 1.17 * tuck;
      right[1] = -left[1];
      left[2] = -0.28;
      right[2] = 0.28;
      tail[1] *= 0.28;
      dorsal[0] = -0.30 * tuck;
      break;
    }
    case "aim": {
      const ready = clamp(t * 3);
      body[0] = -0.31 * ready + 0.026 * sin(t * 16);
      head[0] = 0.08 * ready;
      body[2] = 0.035 * stroke;
      left[2] = 0.37 * ready;
      right[2] = -left[2];
      tail[1] = -0.22 * sin(t * 13);
      break;
    }
    case "splash": {
      const slap = sin(PI * clamp(k * 1.34));
      body[0] = 0.40 * slap;
      head[0] = -0.15 * slap;
      left[2] = -0.61 * slap;
      right[2] = 0.61 * slap;
      tail[1] = -0.44 * slap;
      break;
    }
    case "stuck": {
      const wriggle = sin(t * 16) * (0.71 + 0.29 * cos(t * 3));
      body[0] = -0.14 + 0.055 * wriggle;
      body[2] = 0.14 * wriggle;
      head[0] = 0.10;
      head[1] = 0.10 * sin(t * 8);
      tail[1] = -0.66 * wriggle;
      dorsal[2] = -0.27 * wriggle;
      left[2] = -0.18 + 0.42 * wriggle;
      right[2] = 0.18 + 0.42 * wriggle;
      left[1] = 0.53;
      right[1] = -0.53;
      break;
    }
    case "free": {
      const squeeze = sin(PI * k);
      body[0] = -0.18 * squeeze;
      head[0] = 0.07;
      tail[1] = 0.72 * squeeze * sin(t * 15);
      left[1] = 0.91 * squeeze;
      right[1] = -left[1];
      break;
    }
    case "hurt": {
      const bump = sin(PI * k);
      body[0] = -0.52 * bump;
      body[2] = 0.27 * bump;
      head[0] = 0.1 * bump;
      head[2] = -0.12 * bump;
      tail[1] = 0.4 * bump;
      left[2] = 0.58 * bump;
      right[2] = -left[2];
      break;
    }
    case "dizzy":
    case "squashed":
      body[0] = -0.14 + 0.13 * cos(t * 4);
      body[2] = 0.51 * sin(t * 4);
      head[2] = -0.11 * sin(t * 4 + 1.2);
      tail[1] = 0.32 * sin(t * 5 + 1);
      left[2] = 0.34;
      right[2] = -0.34;
      break;
    case "carried":
    case "flying":
      body[2] = 0.18 * sin(t * 7);
      tail[1] = 0.5 * sin(t * 9);
      left[2] = 0.45 + 0.28 * sin(t * 14);
      right[2] = -0.45 + 0.28 * sin(t * 14);
      break;
    case "jailed":
    case "sorry":
      body[0] = 0.12;
      head[0] = 0.10;
      tail[1] = 0.2 * cos(t * 3);
      break;
    case "grab":
    case "spin":
    case "carry":
    case "toss":
    case "catchAndSlam":
      left[1] = -0.92;
      right[1] = 0.92;
      left[2] = 0.46;
      right[2] = -0.46;
      break;
    case "kick":
      body[0] = 0.31 * sin(PI * clamp(t / 0.24));
      tail[1] = -0.68 * sin(PI * clamp(t / 0.24));
      break;
    case "throwRattle": {
      const flick = clamp(t / 0.20);
      body[0] = -0.19 + 0.24 * flick;
      body[2] = 0.26 - 0.42 * flick;
      left[1] = -0.85 * flick;
      left[2] = 0.20 + 0.44 * flick;
      right[2] = -0.46;
      tail[1] = 0.44 - 0.76 * flick;
      break;
    }
    case "cheer":
    case "swapIn":
      body[0] = -0.25;
      body[2] = 0.24 * sin(t * 8);
      left[2] = 0.5;
      right[2] = -0.5;
      tail[1] = -0.67 * sin(t * 9);
      break;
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
    else if (i !== J.body) bones[i].premultiply(bones[J.body]);
  });
}
