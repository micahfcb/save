/** The rooster keeps time with his head, wings, feet and the hinge of his beak. */
import { Matrix4 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos } = Math;
export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, armL, armR, legL, legR, cape, jaw, tail, shades] = o;
  const step = sin(way * 3.3) * fast;

  body[0] = .06 + .12 * fast;
  body[2] = step * -.073;
  head[0] = -.06 + .073 * cos(way * 6.6) * fast;
  head[2] = -.075;
  armL[0] = -.44 * step;
  armR[0] = -1.09 + .13 * step;
  armL[2] = .29;
  armR[2] = -.31;
  legL[0] = .84 * step;
  legR[0] = -.84 * step;
  cape[0] = .10 + .43 * fast;
  tail[2] = .16 * step + .055 * sin(time * 3.7);
  jaw[0] = .055 * Math.max(0, sin(time * 9));

  switch (act) {
    case "enter":
    case "cheer":
      armL[2] = 1.05 + .57 * sin(k * Math.PI);
      armR[0] = -1.58;
      head[0] = -.24 * sin(k * Math.PI);
      jaw[0] = .15 + .18 * Math.max(0, sin(t * 16));
      break;
    case "herd":
    case "walk":
      body[0] = .20;
      head[0] = -.07 + .105 * cos(way * 6.6);
      head[1] = .12 * sin(t * 2.9);
      armL[2] = .62;
      armR[0] = -.97;
      break;
    case "crow":
    case "strike":
      body[0] = -.24 + .31 * k;
      head[0] = -.33 + .34 * k;
      head[2] = -.11 + .13 * sin(t * 11);
      armR[0] = -1.79;
      armR[2] = -.12;
      armL[2] = 1.27 + .17 * sin(t * 12);
      jaw[0] = .19 + .38 * Math.abs(sin(t * 13));
      tail[2] = .22 * sin(t * 14);
      break;
    case "strut":
      head[0] = -.23 + .11 * cos(t * 9);
      head[2] = -.19;
      armL[2] = .79 + .28 * sin(t * 8);
      armR[0] = -1.56;
      legL[0] = .77 * sin(t * 8);
      legR[0] = -.77 * sin(t * 8);
      tail[2] = .16 + .23 * cos(t * 8);
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed":
      body[2] = .18 * sin(t * 5);
      head[2] = .31 * cos(t * 4);
      shades[1] = .22;
      shades[2] = -.28;
      jaw[0] = .29 + .14 * sin(t * 8.5);
      armL[2] = .96;
      armR[0] = -.65;
      armR[2] = -.83;
      break;
    case "jailed":
    case "sorry":
      head[0] = .34;
      head[2] = -.15;
      armL[0] = -.26;
      armR[0] = -.38;
      armL[2] = -.13;
      armR[2] = .14;
      tail[0] = -.23;
      break;
    case "turned":
      body[0] = .21;
      body[2] = -.14;
      shades[1] = .16;
      shades[2] = -.37;
      armL[2] = .86;
      armR[0] = -1.40;
      jaw[0] = .19;
      break;
    case "grab":
    case "toss":
    case "spin":
      armL[0] = armR[0] = -1.64;
      jaw[0] = .26;
      break;
    case "carry":
    case "catchAndSlam":
      armL[0] = armR[0] = -2.76;
      break;
    case "kick":
      legR[0] = -1.39 * sin(Math.min(1, t / .23) * Math.PI);
      armL[0] = -.75;
      jaw[0] = .16;
      break;
  }
  return o;
}

const m = new Matrix4(), t = new Matrix4();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    const shades = i === J.shades;
    bones[i].makeTranslation(x, y + (shades ? turn[1] : 0), z)
      .multiply(m.makeRotationY(shades ? 0 : turn[1]))
      .multiply(m.makeRotationZ(turn[2]))
      .multiply(m.makeRotationX(turn[0]))
      .multiply(t.makeTranslation(-x, -y, -z));
    if (i === J.jaw || shades) bones[i].premultiply(bones[J.head]);
    else if (i !== J.body && i !== J.legL && i !== J.legR) bones[i].premultiply(bones[J.body]);
  });
}
