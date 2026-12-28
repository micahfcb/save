/** The squeeze toy paddles from the hips, tips at the prow and buckles as it drains. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][] & { squash?: number };
const { sin, cos, PI } = Math;
const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, near, far, cape] = o;
  const paddle = sin(way * 3.5) * fast, roll = sin(time * 2.0);
  body[0] = .025 * cos(time * 2.4) - .088 * fast;
  body[2] = .032 * roll + .085 * paddle;
  head[1] = .075 * sin(time * 1.4);
  head[2] = -.059 * roll;
  left[2] = .063 + .245 * paddle; right[2] = -.063 + .245 * paddle;
  left[1] = -.15 * paddle; right[1] = -.15 * paddle;
  near[0] = .54 * paddle; far[0] = -.54 * paddle;
  cape[0] = -.06 - .19 * fast;

  switch (act) {
    case "enter":
    case "cheer":
      head[0] = -.16 * sin(PI * k);
      left[2] += .34 * sin(PI * k);
      right[2] -= .34 * sin(PI * k);
      break;
    case "swim":
    case "sail":
    case "float":
    case "rise":
      body[0] = -.07 + .039 * cos(t * 5.9);
      body[2] = .065 * sin(t * 5.9);
      head[0] = -.04;
      left[2] = .18 + .17 * sin(t * 5.9 + .4);
      right[2] = -.18 + .17 * sin(t * 5.9 + .4);
      break;
    case "strike":
    case "windup":
    case "whistle":
    case "warn":
      body[0] = -.16 * sin(PI * ease(k));
      head[0] = -.14;
      head[1] = -.17;
      left[2] = .38; right[2] = -.29;
      left[0] = -.35; right[0] = -.24;
      break;
    case "stuck":
    case "plug":
    case "draining":
    case "drain":
    case "deflate": {
      const fall = ease(k * 1.7);
      const wobble = (1 - fall) * sin(t * 10.2);
      o.squash = .14 + .72 * fall;
      body[0] = .12 + .29 * fall;
      body[2] = .11 * wobble - .17 * fall;
      head[0] = .18 + .37 * fall;
      head[2] = .24 * wobble + .32 * fall;
      left[2] = .42 + .41 * fall; right[2] = -.31 - .39 * fall;
      break;
    }
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
    case "flat":
      o.squash = .75 + .044 * sin(t * 3.8);
      body[0] = .19;
      body[2] = .13 * sin(t * 3.8);
      head[0] = .33;
      head[2] = .20 * sin(t * 3.8 + .7);
      left[2] = .71; right[2] = -.59;
      break;
    case "sorry":
    case "jailed":
      o.squash = .34;
      head[0] = .32;
      head[2] = -.14;
      break;
    case "free":
    case "hurt":
      o.squash = .38 * sin(PI * k);
      body[0] = -.27 * sin(PI * k);
      head[2] = .29 * sin(PI * k);
      left[2] = .49; right[2] = -.44;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0] = right[0] = -.77;
      left[2] = .30; right[2] = -.30;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -1.26;
      left[2] = .49; right[2] = -.49;
      break;
    case "kick": {
      const flick = sin(PI * Math.min(1, t / .24));
      far[0] = -1.1 * flick;
      body[0] = .22 * flick;
      left[2] = .29 * flick;
      break;
    }
  }
  return o;
}

const turnMatrix = new Matrix4(), pivot = new Matrix4(), squash = new Matrix4();
/** Bend around the molded joints, then squeeze toward the floor with a widening crease. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, blend: number): void {
  now.forEach((turn, i) => {
    for (let axis = 0; axis < 3; axis++) turn[axis] += (to[i][axis] - turn[axis]) * blend;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x,y,z)
      .multiply(turnMatrix.makeRotationY(turn[1]))
      .multiply(turnMatrix.makeRotationZ(turn[2]))
      .multiply(turnMatrix.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x,-y,-z));
    if (i !== J.body && i !== J.legL && i !== J.legR) bones[i].premultiply(bones[J.body]);
  });
  const pressure = now.squash ?? 0;
  const next = pressure + ((to.squash ?? 0) - pressure) * blend;
  now.squash = next;
  squash.makeScale(1 + .24 * next, 1 - .57 * next, 1 + .14 * next);
  for (let i = 0; i < JOINT.length; i++) bones[i].premultiply(squash);
}
