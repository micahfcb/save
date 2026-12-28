/** Joint motion for the horseshoe, its hinged plate, and the arc between the poles. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos } = Math;

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, armL, armR, legL, legR, cape, arc] = o;
  const swing = sin(way * 2.7) * fast;

  body[0] = .025 * sin(time * 2.2) + .11 * fast;
  body[2] = .033 * cos(way * 2.7) * fast;
  legL[0] = .68 * swing;
  legR[0] = -.68 * swing;
  armL[0] = -.55 * swing;
  armR[0] = .55 * swing;
  armL[2] = .16;
  armR[2] = -.16;
  head[0] = -.03 + .037 * cos(time * 2.2);
  cape[0] = .04 + .51 * fast;
  arc[1] = .001;

  switch (act) {
    case "enter":
    case "cheer":
      armL[2] = .45 + .93 * sin(Math.PI * Math.min(1, k));
      armR[2] = -.7 - .8 * sin(Math.PI * Math.min(1, k));
      head[2] = -.10;
      break;
    case "steer":
    case "walk":
      head[1] = .11 * sin(time * 2.6);
      head[2] = .10 * swing;
      break;
    case "stuck":
      body[0] = .18;
      body[2] = .075 * sin(t * 13);
      head[0] = -.18;
      head[2] = -.10 * sin(t * 8);
      armL[0] = armR[0] = -.62;
      armL[2] = .81 + .17 * sin(t * 19);
      armR[2] = -1.02 + .15 * cos(t * 19);
      arc[1] = .56 + .29 * sin(t * 17);
      break;
    case "reverse":
    case "windup":
      body[0] = -.19;
      head[0] = -.20;
      head[2] = .08 * sin(t * 16);
      armL[0] = -.58 - 1.12 * k;
      armR[0] = -.52 - .95 * k;
      armL[2] = .69;
      armR[2] = -.59;
      arc[1] = .49 + .59 * k + .14 * sin(t * 19);
      break;
    case "snap":
    case "strike":
      body[0] = -.14 + .39 * k;
      head[0] = -.23 + .28 * k;
      armL[0] = armR[0] = -2.09 + .78 * k;
      armL[2] = .21;
      armR[2] = -.26;
      arc[1] = .93 - .37 * k + .10 * sin(t * 25);
      break;
    case "free":
    case "hurt":
      body[0] = -.29 * sin(k * Math.PI);
      head[0] = -.32;
      armL[2] = 1.15;
      armR[2] = -1.21;
      arc[1] = .76 * (1 - k);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2] = .17 * sin(t * 4);
      head[2] = .23 * sin(t * 4 + 1);
      armL[2] = .69;
      armR[2] = -.69;
      break;
    case "jailed":
    case "sorry":
      head[0] = .28;
      armL[0] = armR[0] = -.48;
      armL[2] = -.19;
      armR[2] = .23;
      break;
    case "turned":
      body[0] = .18;
      body[2] = -.11;
      head[1] = .14;
      head[2] = -.23;
      armL[2] = 1.10;
      armR[2] = -.69;
      arc[1] = .66 + .16 * sin(time * 17);
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0] = armR[0] = -1.63;
      break;
    case "carry":
    case "catchAndSlam":
      armL[0] = armR[0] = -2.75;
      break;
    case "kick":
      legR[0] = -1.37 * sin(Math.min(1, t / .21) * Math.PI);
      armL[0] = -.8;
      armR[0] = .6;
      break;
  }
  arc[0] = .05 * sin(time * 16);
  arc[2] = .06 * cos(time * 19);
  return o;
}

const m = new Matrix4(), t = new Matrix4();
/** Leg joints stay on the ground. The arc expands around its midpoint. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const bone = bones[i].makeTranslation(x, y, z);
    if (i === J.arc) {
      const scale = Math.max(.001, turn[1]);
      bone.multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(m.makeScale(scale, scale, scale));
    } else {
      bone.multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]));
    }
    bone.multiply(t.makeTranslation(-x, -y, -z));
    if (i !== J.body && i !== J.legL && i !== J.legR) bone.premultiply(bones[J.body]);
  });
}
