/** A packing machine that leans around its drive shaft and folds to fit a carton. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { abs, sin, cos, PI, min } = Math;
const cap = (x: number) => Math.max(0, min(1, x));
const DAZED = new Set(["dizzy", "carried", "flying", "squashed"]);
const PROUD = new Set(["cheer", "free", "swapIn"]);
const POINT = new Set(["test", "guide", "look", "waiting", "enter"]);
const HANDS = new Set(["grab", "toss", "spin", "strike", "windup", "belt"]);

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, bowStrength = k): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, armL, armR, treadL, treadR, cape, spool, drive, pinion, bowL, bowR] = o;
  const pace = sin(way * 2.92) * fast;
  body[0] = .025 * sin(time * 2.8) + .096 * fast;
  body[2] = -.029 * pace;
  head[0] = -.028 * sin(time * 2.8 + .41);
  head[2] = .024 * pace;
  armL[0] = -.60 * pace;
  armR[0] = .60 * pace;
  armL[2] = .17;
  armR[2] = -.17;
  treadL[0] = .65 * pace;
  treadR[0] = -.65 * pace;
  cape[0] = .07 + .59 * fast + .044 * sin(time * 6.7);
  cape[2] = .038 * pace;
  const engaged = act === "ride" || act === "pack" || act === "bow";
  const revs = time * (1.03 + (engaged ? 5.3 : 0)) + way * .24;
  drive[2] = revs;
  pinion[2] = -.31 - revs * 1.25;
  spool[2] = -.10 - revs * .46;
  bowL[1] = .82;
  bowR[1] = -.77;

  if (POINT.has(act)) {
    head[1] = .25 * sin(time * 1.31);
    head[2] = -.10 * cos(time * 1.40);
    armL[0] = -.87 - .32 * sin(time * 1.87);
    armL[2] = .35 + .13 * cos(time * 2.9);
    body[0] = .10;
  }
  if (act === "ride") {
    body[0] = .14;
    body[2] = .135 * sin(time * 6.1);
    head[0] = -.16;
    head[2] = -.13 * sin(time * 6.1);
    armL[0] = -.82 + .26 * sin(time * 6.1);
    armR[0] = -.82 - .26 * sin(time * 6.1);
    armL[2] = 1.12;
    armR[2] = -1.12;
    treadL[0] = .11 - .08 * sin(time * 6.1);
    treadR[0] = .11 + .08 * sin(time * 6.1);
  }
  if (act === "ribbon" || act === "feed") {
    body[0] = .17;
    head[0] = .22 + .17 * sin(time * 4.8);
    head[1] = -.22;
    armL[0] = -1.44 - .17 * sin(time * 5.3);
    armR[0] = -1.22 + .15 * sin(time * 5.3);
    armL[2] = .30;
    armR[2] = -.30;
    bowL[1] = .43;
    bowR[1] = -.45;
  }
  if (act === "pack") {
    const f = cap(k);
    body[0] = .11 + .39 * f;
    head[0] = .19 + .59 * f;
    head[2] = -.11 + .10 * f;
    armL[0] = -1.17 + .82 * f;
    armR[0] = -1.08 + .77 * f;
    armL[2] = .42 - .76 * f;
    armR[2] = -.42 + .76 * f;
    treadL[0] = -.26 * f;
    treadR[0] = -.22 * f;
  }
  if (act === "bow") {
    const f = cap(bowStrength);
    const tuck = sin(PI * cap(f * 1.16));
    body[0] = .10 + .59 * tuck;
    head[0] = .14 + .49 * tuck;
    head[2] = -.16 * tuck;
    armL[0] = -1.49 + .65 * f;
    armR[0] = -1.32 + .73 * f;
    armL[2] = -.46 + 1.37 * f;
    armR[2] = .46 - 1.43 * f;
    bowL[1] = .87 * (1 - f);
    bowR[1] = -.87 * (1 - f);
    bowL[2] = .35 * sin(PI * f) + .125 * f;
    bowR[2] = -.35 * sin(PI * f) - .115 * f;
  }
  if (PROUD.has(act)) {
    head[0] = -.14 - .10 * sin(time * 6.6);
    head[2] = -.088;
    armL[0] = -1.45 - .64 * sin(t * 8.7);
    armR[0] = -1.46 + .64 * sin(t * 8.7);
    armL[2] = .76;
    armR[2] = -.76;
    bowL[1] = .33;
    bowR[1] = -.33;
  }
  if (DAZED.has(act)) {
    body[2] = .102 * sin(t * 4.6);
    body[0] = -.12 + .04 * sin(t * 4.1);
    head[2] = .19 + .10 * sin(t * 5.2);
    head[0] = -.16 * cos(t * 3.4);
    armL[2] = .64 + .13 * sin(t * 6.3);
    armR[2] = -.80 + .18 * sin(t * 6.3 + 1.3);
    armL[0] = -.55;
    armR[0] = -.43;
    treadL[0] = .16;
    treadR[0] = -.23;
    spool[2] = .49 * sin(t * 7.8);
  }
  if (act === "jailed" || act === "sorry") {
    body[0] = .12;
    head[0] = .24;
    head[2] = -.082;
    armL[0] = armR[0] = -.42;
    armL[2] = -.13;
    armR[2] = .13;
    spool[2] = -.29;
  }
  if (HANDS.has(act)) {
    armL[0] = -1.50 - .13 * cos(t * 10.2);
    armR[0] = -1.53 + .13 * cos(t * 10.2);
    body[0] = .13;
  }
  if (act === "carry" || act === "catchAndSlam") {
    armL[0] = -2.63;
    armR[0] = -2.59;
  }
  if (act === "kick") {
    const swing = sin(min(1, t / .33) * PI);
    body[0] = -.14 * swing;
    treadL[0] = .19 * swing;
    treadR[0] = -1.08 * swing;
    armL[0] = -.46 * swing;
    armR[0] = .72 * swing;
    cape[0] += .35 * abs(swing);
  }
  return o;
}

const rot = new Matrix4(), offset = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const bone = bones[i];
    bone.makeTranslation(x, y, z).multiply(rot.makeRotationY(turn[1])).multiply(rot.makeRotationZ(turn[2]))
      .multiply(rot.makeRotationX(turn[0])).multiply(offset.makeTranslation(-x, -y, -z));
    if (i === J.spool) bone.premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) bone.premultiply(bones[J.body]);
  });
}
