/** The queen holds a clockwork stance between turns and unfolds at the key. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI, min } = Math;
const BRIGHT = new Set(["free", "cheer", "swapIn"]);
const DAZED = new Set(["dizzy", "carried", "flying", "squashed"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, footL, footR, cape, skirt, crown, coil] = o;
  const step = sin(way * 2.54) * fast, tick = sin(time * 3.16);
  body[0] = .022 * tick + .053 * fast;
  head[0] = -.021 * tick;
  head[2] = .036 * step;
  left[0] = -.478 * step;
  right[0] = .478 * step;
  left[2] = .211;
  right[2] = -.214;
  footL[0] = .603 * step;
  footR[0] = -.603 * step;
  cape[0] = .062 + .518 * fast + .034 * sin(time * 5.2);
  cape[2] = -.050 * step;
  skirt[1] = .060 * step;
  crown[2] = .021 * sin(time * 4.6);
  coil[1] = time * .87;

  if (act === "enter" || act === "board") {
    const f = sin(PI * k);
    head[0] = .103 + .241 * f;
    head[1] = .247 * sin(time * 2.01);
    head[2] = -.088;
    left[0] = -.58 - .23 * f;
    right[0] = -.32;
    left[2] = .384 + .14 * f;
    right[2] = -.265;
  }
  if (act === "ride") {
    const turn = sin(time * 2.53), lift = cos(time * 2.53);
    body[2] = .084 * turn;
    head[2] = -.101 * turn;
    head[1] = .216 * turn;
    left[0] = -.62 + .21 * lift;
    right[0] = -.48 - .21 * lift;
    left[2] = .696 + .22 * turn;
    right[2] = -.701 + .22 * turn;
    skirt[1] = .176 * lift;
  }
  if (act === "transfer") {
    const f = sin(PI * k);
    body[0] = .171 * f;
    body[2] = -.121 * f;
    head[0] = -.120 - .097 * f;
    left[0] = -.75;
    right[0] = -.76;
    left[2] = .855 + .54 * f;
    right[2] = -.855 - .53 * f;
    footL[0] = .242 * f;
    footR[0] = -.613 * f;
    cape[0] += .32 * f;
    crown[2] = -.080 * f;
  }
  if (act === "key") {
    body[0] = .122;
    body[2] = .066 * tick;
    head[0] = .199 + .063 * tick;
    head[1] = .241 * cos(time * 1.9);
    left[0] = -1.062 - .104 * tick;
    right[0] = -.357;
    left[2] = .358;
    right[2] = -.19;
    coil[1] = 1.54 + .48 * tick;
  }
  if (act === "spring") {
    const snap = sin(PI * k), twist = sin(PI * 2 * k);
    body[0] = -.22 * snap;
    body[1] = .24 * twist;
    head[0] = -.237 * snap;
    head[2] = -.081 * twist;
    left[0] = -1.20 + .505 * twist;
    right[0] = -1.28 - .52 * twist;
    left[2] = .81 + .98 * snap;
    right[2] = -.80 - .97 * snap;
    skirt[1] = .25 * twist;
    skirt[2] = -.109 * snap;
    crown[2] = .162 * twist;
    coil[1] = .42 + k * PI * 8;
    footL[0] = -.43 * snap;
    footR[0] = .36 * snap;
  }
  if (BRIGHT.has(act)) {
    body[0] = -.10;
    head[0] = -.16;
    head[2] = .062 * sin(t * 8.7);
    left[0] = -1.38 - .24 * sin(t * 8.1);
    right[0] = -1.39 + .24 * sin(t * 8.1);
    left[2] = 1.49;
    right[2] = -1.55;
  }
  if (DAZED.has(act)) {
    body[2] = .171 * sin(t * 4.66);
    body[0] = -.093 + .055 * cos(t * 3.6);
    head[2] = -.233 + .131 * cos(t * 4.7);
    head[0] = .101 * sin(t * 4.8);
    left[2] = .558 + .119 * sin(t * 7);
    right[2] = -.77;
    left[0] = -.518;
    right[0] = -.810;
    crown[2] = .204 * sin(t * 6.4);
  }
  if (act === "jailed" || act === "sorry") {
    head[0] = .33;
    head[2] = .103;
    body[0] = .105;
    left[0] = -.56;
    right[0] = -.48;
    left[2] = -.17;
    right[2] = .17;
  }
  if (act === "grab" || act === "toss" || act === "spin") {
    left[0] = -1.55 - .16 * cos(t * 9.4);
    right[0] = -1.53 + .17 * cos(t * 9.4);
  }
  if (act === "carry" || act === "catchAndSlam") left[0] = right[0] = -2.62;
  if (act === "kick") {
    const f = sin(min(1, t / .32) * PI);
    footR[0] = -1.18 * f;
    footL[0] = .29 * f;
    body[0] = -.13 * f;
    left[0] = -.51 * f;
    right[0] = .61 * f;
    skirt[0] = -.156 * f;
    cape[0] += .27 * f;
  }
  return o;
}

const rot = new Matrix4(), offset = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i], b = bones[i];
    b.makeTranslation(x, y, z).multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2]))
      .multiply(rot.makeRotationX(turn[0])).multiply(offset.makeTranslation(-x, -y, -z));
    if (i === J.crown) b.premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) b.premultiply(bones[J.body]);
  });
}
