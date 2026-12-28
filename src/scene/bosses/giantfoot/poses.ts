/** Biggy rocks from heel to toe. The tongues and eyelets follow each boot. */
import { Matrix4, Quaternion, Vector3 } from "three";
import { J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const out: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, , , , left, right, cape] = out;
  const step = sin(way * 3.27) * fast;
  left[0] = .06 + .33 * step + .025 * sin(time * 3.8);
  right[0] = .04 - .33 * step + .021 * sin(time * 3.8 + 1.75);
  left[2] = -.056 + .06 * step;
  right[2] = .056 + .06 * step;
  body[0] = .028 * sin(time * 3.8) + .11 * fast;
  cape[0] = -.075 - fast * .51;
  cape[2] = .13 * sin(time * 6.4);

  switch (act) {
    case "enter":
    case "cheer":
    case "free": {
      const s = sin(PI * k);
      left[0] = -.29 * s;
      right[0] = -.34 * s;
      left[1] = .26 * s;
      right[1] = -.26 * s;
      left[2] = -.22 * s;
      right[2] = .22 * s;
      cape[0] = -.44 * s;
      break;
    }
    case "stomp":
    case "strike":
    case "windup": {
      const heel = sin(PI * Math.min(1, k * 1.41));
      left[0] = -.75 * heel;
      left[2] = -.14 * heel;
      right[0] = .18 + heel * .12;
      right[2] = .10;
      body[0] = -.12 * heel;
      cape[0] = -.29 - .42 * heel;
      break;
    }
    case "hop":
    case "tug":
    case "stuck":
    case "tied": {
      const bounce = sin(t * 9.1);
      left[0] = .28 * bounce;
      right[0] = -.28 * bounce;
      left[1] = -.11;
      right[1] = .11;
      left[2] = .14 + .10 * bounce;
      right[2] = -.14 + .10 * bounce;
      cape[2] = .32 * bounce;
      break;
    }
    case "hurt":
      left[0] = -.43 * sin(k * PI);
      right[0] = left[0] * .90;
      left[2] = -.32;
      right[2] = .27;
      break;
    case "dizzy":
    case "carried":
    case "flying":
    case "squashed": {
      const droop = .24 * sin(t * 4.9);
      left[0] = .16 + droop;
      right[0] = .16 - droop;
      left[1] = -.21;
      right[1] = .22;
      left[2] = -.26 + .12 * cos(t * 5);
      right[2] = .24 + .12 * cos(t * 5);
      cape[2] = .27 * cos(t * 5);
      break;
    }
    case "jailed":
    case "sorry":
      left[0] = right[0] = .13;
      left[1] = -.17;
      right[1] = .17;
      left[2] = .08;
      right[2] = -.08;
      break;
    case "kick":
      left[0] = -.94 * sin(Math.min(1, t / .22) * PI);
      right[0] = .19;
      break;
    case "grab":
    case "toss":
    case "spin":
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -.16;
      cape[0] = -.29;
      break;
  }
  return out;
}

const rot = new Matrix4(), shift = new Matrix4();
const anchorLeft = new Vector3(), anchorRight = new Vector3(), direction = new Vector3();
const center = new Vector3(), scale = new Vector3(), axis = new Vector3(1, 0, 0), strap = new Quaternion();
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number, paired = true): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft;
    const [jointX, y, z] = JOINT[i];
    const x = !paired && (i === J.legL || i === J.legR) ? 0 : jointX;
    bones[i].makeTranslation(x, y, z).multiply(rot.makeRotationY(turn[1]))
      .multiply(rot.makeRotationZ(turn[2])).multiply(rot.makeRotationX(turn[0]))
      .multiply(shift.makeTranslation(-x, -y, -z));
    if (i !== J.body) bones[i].premultiply(bones[J.body]);
  });
  if (paired) {
    const [, y, z] = JOINT[J.bridge];
    anchorLeft.set(-.44, y, z).applyMatrix4(bones[J.legR]);
    anchorRight.set(.44, y, z).applyMatrix4(bones[J.legL]);
    direction.subVectors(anchorRight, anchorLeft);
    const length = direction.length();
    center.copy(anchorLeft).lerp(anchorRight, .5);
    strap.setFromUnitVectors(axis, direction.normalize());
    bones[J.bridge].compose(center, strap, scale.set(length / .88, 1, 1)).multiply(shift.makeTranslation(0, -y, -z));
  }
}
