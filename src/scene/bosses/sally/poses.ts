/** Sally's head, jaw and ribbon tongue move independently above the scarf. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos } = Math;

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, _armL, _armR, _legL, _legR, cape, jaw, tongue] = o;
  const sway = sin(way * 2.3) * fast;
  body[0] = .048 * fast + .025 * sin(time * 2.3);
  body[2] = .09 * sway;
  head[0] = -.048 + .036 * cos(way * 3.7);
  head[1] = .085 * sway;
  head[2] = .063 * sway - .035;
  cape[0] = .09 + .30 * fast;
  cape[2] = .063 * sway;
  jaw[0] = .07 + .025 * sin(time * 4.);
  tongue[1] = .001;

  switch (act) {
    case "enter":
    case "cheer":
      head[2] = -.13;
      head[0] = -.18 * sin(k * Math.PI);
      jaw[0] = .17 + .14 * Math.abs(sin(t * 7));
      tongue[1] = .82 * Math.max(0, sin(t * 5));
      break;
    case "follow":
    case "walk":
      body[0] = .11;
      head[0] = -.074 + .055 * cos(way * 4.3);
      tongue[1] = .77 * Math.pow(Math.max(0, sin(time * 4.4)), 5);
      break;
    case "snag":
    case "stuck":
      body[2] = -.23 + .10 * sin(t * 9);
      head[0] = -.21 + .095 * sin(t * 12);
      head[1] = -.28 + .13 * sin(t * 8);
      head[2] = .14 - .21 * sin(t * 9);
      jaw[0] = .22 + .12 * sin(t * 16);
      tongue[1] = .54 + .30 * cos(t * 13);
      break;
    case "bite":
    case "snap":
    case "strike":
      body[0] = -.11 + .32 * sin(k * Math.PI);
      head[0] = -.25 + .47 * k;
      head[2] = .11 - .18 * k;
      jaw[0] = .64 * sin(Math.min(1, k * 1.64) * Math.PI) + .09;
      tongue[1] = .96 * (1 - k);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2] = .159 * sin(t * 4.5);
      head[2] = .34 * cos(t * 4.3);
      head[0] = .14 * sin(t * 8);
      jaw[0] = .24 + .12 * sin(t * 6.8);
      tongue[1] = .46;
      tongue[2] = -.16;
      break;
    case "jailed":
    case "sorry":
      head[0] = .320;
      head[2] = .14;
      body[0] = -.06;
      jaw[0] = .024;
      break;
    case "turned":
      body[0] = .16;
      head[0] = .16;
      head[2] = -.21;
      jaw[0] = .30;
      tongue[1] = .78 + .18 * sin(time * 14);
      break;
    case "kick":
    case "grab":
    case "spin":
    case "toss":
      body[0] = .23 * sin(Math.min(1, k) * Math.PI);
      head[0] = -.18 + .19 * k;
      jaw[0] = .18;
      break;
  }
  return o;
}

const m = new Matrix4(), t = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const bone = bones[i].makeTranslation(x, y, z);
    const scale = i === J.tongue ? Math.max(.001, turn[1]) : 1;
    bone.multiply(m.makeRotationY(i === J.tongue ? 0 : turn[1]))
      .multiply(m.makeRotationZ(turn[2]))
      .multiply(m.makeRotationX(turn[0]))
      .multiply(m.makeScale(scale, scale, scale))
      .multiply(t.makeTranslation(-x, -y, -z));
    if (i === J.tongue) bone.premultiply(bones[J.jaw]);
    else if (i === J.jaw) bone.premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) bone.premultiply(bones[J.body]);
  });
}
