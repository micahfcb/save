/** A conductor's wingbeat and an articulated bill for the long notes. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI, min } = Math;
const CHEER = new Set(["cheer", "free", "swapIn"]);
const DAZED = new Set(["dizzy", "carried", "flying", "squashed"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, wingL, wingR, legL, legR, cape, jaw, crest, tail] = o;
  const pace = sin(way * 2.62) * fast, breath = sin(time * 2.4);
  body[0] = .025 * breath + .078 * fast;
  body[2] = .032 * pace;
  head[0] = -.029 * breath;
  head[1] = .030 * sin(time * 2.8);
  head[2] = -.036 * pace;
  wingL[0] = -.454 * pace;
  wingR[0] = .454 * pace;
  wingL[2] = .140;
  wingR[2] = -.152;
  legL[0] = .572 * pace;
  legR[0] = -.572 * pace;
  crest[2] = .050 * sin(time * 3.8 - .24) - .056 * pace;
  tail[1] = .085 * pace;
  tail[0] = .042 * sin(time * 2.6);
  cape[0] = .076 + .520 * fast + .04 * sin(time * 5.3);
  cape[2] = -.045 * pace;

  if (act === "enter") {
    const charge = sin(PI * k);
    body[0] = -.12 * charge;
    head[0] = -.18 * charge;
    wingL[2] = .84 + .95 * charge;
    wingR[2] = -.80 - 1.02 * charge;
    jaw[0] = .24 * charge;
  }
  if (act === "listen") {
    const lean = sin(time * 1.72);
    body[2] = .055 * lean;
    head[2] = .14 * cos(time * 1.77);
    head[1] = .29 * lean;
    wingL[0] = -.30 - .093 * cos(time * 2.41);
    wingR[2] = -.317;
    tail[1] = .13 * lean;
  }
  if (act === "conduct") {
    const tick = sin(time * 5.7), lift = cos(time * 5.7);
    body[2] = .115 * tick;
    head[2] = -.137 * tick;
    head[0] = -.126 * lift;
    wingL[2] = 1.31 + .52 * tick;
    wingR[2] = -1.31 + .53 * tick;
    wingL[0] = -.64 + .49 * lift;
    wingR[0] = -.63 - .45 * lift;
    jaw[0] = .060 + .12 * Math.max(0, tick);
    tail[1] = -.18 * tick;
  }
  if (act === "flare" || act === "windup" || act === "strike") {
    const grow = Math.min(1, t * 5);
    const shake = sin(time * 13);
    body[0] = -.084 * grow + .081 * shake;
    head[0] = -.14 * grow + .074 * shake;
    head[1] = .21 * sin(time * 3.9);
    wingL[2] = .81 + grow * 1.10 + .097 * shake;
    wingR[2] = -.88 - grow * 1.12 - .098 * shake;
    wingL[0] = wingR[0] = -.327;
    jaw[0] = .24 + .31 * grow;
    crest[2] += .11 * shake;
  }
  if (act === "sing") {
    const swell = .69 + .31 * sin(PI * k), voice = sin(t * 15.8);
    body[0] = -.116 * swell;
    head[0] = -.256 * swell;
    head[2] = .049 * voice;
    wingL[2] = 1.43 + .62 * swell + .096 * voice;
    wingR[2] = -1.34 - .61 * swell - .078 * voice;
    wingL[0] = -.215;
    wingR[0] = -.203;
    jaw[0] = .44 + .319 * swell + .063 * voice;
    crest[2] += .108 * sin(t * 10.1);
    tail[0] = .132 + .084 * voice;
  }
  if (act === "surrender") {
    const bow = sin(PI * k);
    body[0] = .50 * bow;
    head[0] = .32 * bow;
    head[2] = -.123;
    wingL[0] = -.67 * bow;
    wingR[0] = -.64 * bow;
    wingL[2] = .18 + .84 * bow;
    wingR[2] = -.23 - .76 * bow;
    jaw[0] = .24 * (1 - bow);
    crest[2] -= .15 * bow;
  }
  if (CHEER.has(act)) {
    const lift = sin(t * 10.5);
    body[0] = -.17;
    head[0] = -.17;
    head[2] = -.10 * lift;
    wingL[2] = 1.95 + .16 * lift;
    wingR[2] = -1.87 + .18 * lift;
    jaw[0] = .31 - .11 * lift;
  }
  if (DAZED.has(act)) {
    body[2] = .135 * sin(t * 4.6);
    body[0] = -.088;
    head[2] = -.227 + .146 * cos(t * 4.7);
    head[0] = -.086 * sin(t * 5.5);
    jaw[0] = .281 + .08 * sin(t * 5.9);
    wingL[2] = .63 + .22 * sin(t * 6);
    wingR[2] = -.59 + .17 * sin(t * 5.5);
    wingL[0] = -.388;
    wingR[0] = -.474;
    crest[2] = -.19 + .13 * sin(t * 5.8);
  }
  if (act === "jailed" || act === "sorry") {
    head[0] = .27;
    head[2] = -.18;
    body[0] = .11;
    wingL[2] = .055;
    wingR[2] = -.06;
    jaw[0] = .07;
  }
  if (act === "grab" || act === "toss" || act === "spin") {
    wingL[0] = -1.44 - .13 * cos(t * 9.2);
    wingR[0] = -1.42 + .15 * cos(t * 9.2);
    jaw[0] = .40;
  }
  if (act === "carry" || act === "catchAndSlam") wingL[0] = wingR[0] = -2.62;
  if (act === "kick") {
    const kick = sin(min(1, t / .33) * PI);
    legR[0] = -1.08 * kick;
    body[0] = -.15 * kick;
    wingL[2] = .39 + .73 * kick;
    wingR[2] = -.35 - .68 * kick;
    jaw[0] = .51 * kick;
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
    if (i === J.jaw || i === J.crest) b.premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) b.premultiply(bones[J.body]);
  });
}
