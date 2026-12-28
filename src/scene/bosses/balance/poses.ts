/** The seal counterbalances from the hips, with flippers and hat following through. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI, min } = Math;
const ROLL = new Set(["roll", "balance", "tilt", "board", "walk", "seek", "plate", "ready", "turn"]);
const WOBBLE = new Set(["wobble", "miss", "drop", "stuck", "hurt", "fall", "bounce", "slip"]);
const BOW = new Set(["bow", "land", "pillow", "rest", "settle", "surrender", "safe", "caught"]);
const SHOW = new Set(["enter", "free", "cheer", "bouquet", "show", "swapIn", "full", "bloom", "flip"]);
const DAZED = new Set(["dizzy", "carried", "flying", "squashed"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]), [body, head, left, right, tailL, tailR, cape, hat, ruff] = o;
  const paddle = sin(way * 2.57) * fast, breath = sin(time * 2.31);
  body[0] = .025 * breath + .092 * fast;
  body[2] = .032 * paddle;
  head[0] = -.035 * breath;
  head[2] = .079 * paddle;
  head[1] = .062 * sin(time * 2.18);
  left[0] = -.414 * paddle;
  right[0] = .414 * paddle;
  left[2] = .108;
  right[2] = -.109;
  tailL[0] = .326 * paddle;
  tailR[0] = -.326 * paddle;
  cape[0] = .085 + .480 * fast + .036 * sin(time * 6.0);
  cape[2] = -.050 * paddle;
  hat[2] = .042 * sin(time * 4.12) - .035 * paddle;
  ruff[0] = .022 * cos(time * 3.97);

  if (ROLL.has(act)) {
    const sway = sin(time * 4.44), movement = .65 + .35 * fast;
    body[2] = .149 * sway * movement;
    head[2] = -.164 * sway * movement;
    head[0] += .012 * cos(time * 4.44);
    left[2] = .812 + .352 * sway;
    right[2] = -.815 + .344 * sway;
    left[0] = -.384 + .224 * cos(time * 4.44);
    right[0] = -.375 - .231 * cos(time * 4.44);
    tailL[1] = -.172 * sway;
    tailR[1] = -.143 * sway;
    hat[2] -= .11 * sway;
  }
  if (WOBBLE.has(act)) {
    const wobble = sin(time * 11.3), pitch = cos(time * 10.7);
    body[0] = -.13 + .13 * pitch;
    body[2] = .256 * wobble;
    head[2] = -.229 * wobble;
    left[2] = 1.24 + .481 * wobble;
    right[2] = -1.28 + .511 * wobble;
    left[0] = -.41 + .24 * pitch;
    right[0] = -.42 - .21 * pitch;
    tailL[0] = .13 + .19 * pitch;
    tailR[0] = .13 - .21 * pitch;
    hat[2] = .228 * sin(time * 11.1 - .66);
    ruff[2] = -.118 * wobble;
  }
  if (BOW.has(act)) {
    const bow = sin(PI * k);
    body[0] = .06 + .432 * bow;
    head[0] = .18 + .491 * bow;
    head[2] = -.048;
    left[0] = -.574 * bow;
    right[0] = -.56 * bow;
    left[2] = .27 + .65 * bow;
    right[2] = -.32 - .67 * bow;
    tailL[0] = .194 * bow;
    tailR[0] = .211 * bow;
  }
  if (SHOW.has(act)) {
    const f = sin(PI * k), toss = sin(t * 7.2);
    body[0] = -.051 - .080 * f;
    head[0] = -.056 - .132 * f;
    head[2] = .089 * toss;
    left[2] = 1.49 + .633 * toss;
    right[2] = -1.51 + .630 * toss;
    left[0] = -.455;
    right[0] = -.498;
    hat[0] = -.201 * f;
    hat[2] = .119 * toss;
    cape[0] += .141 * f;
  }
  if (DAZED.has(act)) {
    body[2] = .182 * sin(t * 4.64);
    body[0] = -.095 + .051 * cos(t * 4.1);
    head[2] = .193 + .156 * cos(t * 5.03);
    head[0] = -.101 * sin(t * 5.5);
    left[2] = .641 + .211 * sin(t * 6.3);
    right[2] = -.81;
    left[0] = -.60;
    right[0] = -.476;
    hat[2] = .23 + .097 * sin(t * 7.6);
  }
  if (act === "jailed" || act === "sorry") {
    head[0] = .32;
    head[2] = -.096;
    body[0] = .115;
    left[0] = -.48;
    right[0] = -.49;
    left[2] = .06;
    right[2] = -.06;
  }
  if (act === "strike" || act === "windup" || act === "grab" || act === "toss" || act === "spin" || act === "juggle") {
    left[0] = -1.44 - .33 * cos(t * 8.14);
    right[0] = -1.44 + .34 * cos(t * 8.14);
    left[2] = .51;
    right[2] = -.50;
  }
  if (act === "carry" || act === "catchAndSlam") left[0] = right[0] = -2.64;
  if (act === "kick") {
    const k0 = sin(min(1, t / .30) * PI);
    tailR[0] = -.603 * k0;
    body[0] = -.156 * k0;
    left[0] = -.98 * k0;
    right[0] = -.30 * k0;
    left[2] = .32 + .41 * k0;
    right[2] = -.30 - .55 * k0;
    cape[0] += .27 * k0;
  }
  return o;
}

const turner = new Matrix4(), offset = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((joint, i) => {
    for (const axis of [0, 1, 2]) joint[axis] += (to[i][axis] - joint[axis]) * soft;
    const [x, y, z] = JOINT[i], b = bones[i];
    b.makeTranslation(x, y, z).multiply(turner.makeRotationY(joint[1])).multiply(turner.makeRotationZ(joint[2]))
      .multiply(turner.makeRotationX(joint[0])).multiply(offset.makeTranslation(-x, -y, -z));
    if (i === J.hat) b.premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.tailL && i !== J.tailR) b.premultiply(bones[J.body]);
  });
}
