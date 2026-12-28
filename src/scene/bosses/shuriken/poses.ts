/** Poses for the folded paper body and the trailing cloth ribbons. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const out: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, footL, footR, cape, ribbon, tip] = out;
  const step = sin(way * 3.8) * fast;
  body[0] = .025 * sin(time * 3.2) + .105 * fast;
  body[2] = -.04 + step * .06;
  head[2] = .06 + .04 * sin(time * 2.4);
  footL[0] = .62 * step;
  footR[0] = -.62 * step;
  left[0] = -.46 * step;
  right[0] = .46 * step;
  left[2] = .18;
  right[2] = -.18;
  cape[0] = .07 + fast * .42;
  ribbon[0] = .094 * sin(time * 9) + .32 * fast;
  ribbon[1] = .103 * cos(time * 5.1);
  ribbon[2] = .12 * sin(time * 6.9);
  tip[0] = .15 * sin(time * 9.6 - .8);
  tip[2] = .18 * sin(time * 7.6 - 1.2);

  switch (act) {
    case "enter":
    case "free":
    case "cheer": {
      const swell = sin(PI * Math.min(1, k));
      body[1] = .32 * swell;
      head[2] = -.16 * swell;
      left[2] = 1.90 + .24 * sin(t * 10);
      right[2] = -1.75 + .28 * sin(t * 10 - .45);
      ribbon[2] = .24 * swell;
      tip[2] = .29 * swell;
      break;
    }
    case "aim":
    case "windup": {
      body[1] = -.31;
      head[1] = .24;
      head[2] = -.16;
      left[0] = -1.14;
      right[0] = -.65;
      right[2] = -1.08;
      ribbon[1] = -.24;
      tip[2] = .22;
      break;
    }
    case "throw":
    case "strike": {
      const whip = sin(PI * Math.min(1, Math.max(0, (k - .22) * 1.35)));
      body[1] = -.26 + .57 * whip;
      body[0] = -.11 + .21 * whip;
      head[2] = -.12 + .31 * whip;
      left[0] = -.74;
      left[2] = .63;
      right[0] = -.62 - 1.23 * whip;
      right[2] = -.49 - .51 * whip;
      ribbon[1] = .27 * whip;
      tip[2] = .29 * whip;
      break;
    }
    case "hide":
    case "stuck": {
      body[1] = .19 * sin(t * 5.2);
      body[0] = .12;
      head[2] = .19 + .17 * sin(t * 6.4);
      left[0] = -.81;
      right[0] = -.95;
      left[2] = .65;
      right[2] = -.55;
      ribbon[2] = -.23;
      tip[2] = -.31;
      break;
    }
    case "hurt":
      body[0] = -.37 * sin(k * PI);
      left[2] = 1.22;
      right[2] = -1.22;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2] = .13 * sin(t * 4.3);
      head[2] = .27 * sin(t * 4.3 + .8);
      left[2] = .61;
      right[2] = -.61;
      ribbon[2] = .22 * sin(t * 5.1);
      tip[2] = .27 * sin(t * 5.1 + 1.6);
      break;
    case "jailed":
    case "sorry":
      head[0] = .28;
      head[2] = -.07;
      left[0] = right[0] = -.86;
      ribbon[2] = -.31;
      tip[2] = -.32;
      break;
    case "grab":
    case "toss":
    case "spin":
      left[0] = right[0] = -1.54;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.74;
      break;
    case "kick":
      footR[0] = -1.29 * sin(Math.min(1, t / .20) * PI);
      left[0] = -.79;
      right[0] = .48;
      break;
  }
  return out;
}

const rot = new Matrix4(), shift = new Matrix4();
const parent = [null, J.body, J.body, J.body, null, null, J.body, J.head, J.ribbon] as const;

export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z).multiply(rot.makeRotationY(turn[1]))
      .multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]))
      .multiply(shift.makeTranslation(-x, -y, -z));
    const p = parent[i];
    if (p !== null) bones[i].premultiply(bones[p]);
  });
}
