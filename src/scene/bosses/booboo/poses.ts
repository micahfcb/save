/** Turns of the bear's joints, with a two-link arm that indicates the current sore spot. */
import { Matrix4, Quaternion, Vector3 } from "three";
import { WOUNDS } from "../../../worlds/booclinic.ts";
import { J, JOINT, WOUND_BONES } from "./model.ts";

export type Pose = [number, number, number][] & { point?: { need: number; amount: number } };
const { PI, sin, cos } = Math;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, need = -1): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, legL, legR, cape, , foreL, foreR] = o;
  const step = sin(way * 3.4) * fast;
  body[0] = 0.03 * sin(time * 3.3) + 0.09 * fast;
  body[2] = 0.08 * step;
  head[2] = -body[2] * 0.63;
  legL[0] = 0.59 * step;
  legR[0] = -0.59 * step;
  left[0] = -0.75 * step;
  right[0] = 0.75 * step;
  left[2] = 0.04;
  right[2] = -0.04;
  foreL[0] = foreR[0] = -0.13;
  cape[0] = -0.13 - 0.33 * fast + 0.08 * sin(time * 8.2);
  cape[2] = 0.13 * step;

  switch (act) {
    case "enter":
      body[0] = 0.14 * (1 - k);
      head[0] = 0.12 * (1 - k);
      left[0] = -0.36 * sin(PI * k);
      right[0] = -left[0];
      break;
    case "point":
      body[0] = 0;
      body[2] = 0;
      if (need >= 0 && need < WOUNDS.length) {
        o.point = { need, amount: 0.88 + 0.12 * clamp(t / 0.24) };
        const { at } = WOUNDS[need];
        head[0] = need === 0 ? -0.10 : 0.13;
        head[1] = Math.sign(at[0]) * 0.13;
        head[2] = -Math.sign(at[0]) * 0.09;
      }
      break;
    case "sniff": {
      const sob = sin(PI * k);
      body[0] = 0.14 + 0.11 * sob;
      head[0] = 0.26 * sob;
      left[0] = -0.50;
      right[0] = -0.34;
      foreL[0] = -0.58 - 0.44 * sob;
      foreR[0] = -0.64;
      break;
    }
    case "cry": {
      const sob = 0.5 + 0.5 * sin(t * 23), reach = clamp(t * 4);
      body[0] = 0.14 + 0.05 * sob;
      body[2] = 0.034 * cos(t * 19);
      head[0] = -0.13 - 0.11 * sob;
      head[2] = 0.04 * cos(t * 19 + 0.5);
      left[0] = right[0] = -0.16 - 0.53 * reach;
      left[2] = 0.27 + 0.19 * sob;
      right[2] = -left[2];
      foreL[0] = foreR[0] = -0.22;
      break;
    }
    case "splash": {
      const burst = sin(PI * clamp(k * 1.25));
      body[0] = 0.40 * burst;
      head[0] = -0.22 * burst;
      left[2] = 0.94 * burst;
      right[2] = -left[2];
      foreL[0] = foreR[0] = -0.35 * burst;
      break;
    }
    case "relief": {
      const breathe = sin(PI * k);
      body[0] = -0.12 * breathe;
      head[0] = -0.18 * breathe;
      head[2] = 0.15 * breathe;
      left[0] = right[0] = -0.65 * breathe;
      foreL[2] = -0.23 * breathe;
      foreR[2] = 0.23 * breathe;
      break;
    }
    case "hug": {
      const hold = clamp((k - 0.27) / 0.29), open = sin(PI * clamp(k * 1.07));
      body[0] = 0.17 * hold;
      body[2] = 0.08 * sin(t * 9) * hold;
      head[0] = -0.14 + 0.23 * hold;
      head[2] = -0.12 * hold;
      left[0] = -0.91 - 0.31 * hold;
      right[0] = -0.91 - 0.31 * hold;
      left[2] = 0.64 * open - 0.34 * hold;
      right[2] = -left[2];
      foreL[2] = -0.80 * hold;
      foreR[2] = 0.80 * hold;
      break;
    }
    case "dizzy":
    case "squashed":
      body[2] = 0.23 * sin(t * 4.2);
      head[0] = 0.11 + 0.17 * cos(t * 4.2);
      head[2] = 0.30 * sin(t * 4.2 + 1.35);
      left[2] = 0.55;
      right[2] = -0.55;
      break;
    case "carried":
    case "flying":
      body[2] = 0.13 * sin(t * 7.5);
      left[2] = 0.87 + 0.25 * sin(t * 14);
      right[2] = -0.87 + 0.25 * sin(t * 14);
      left[0] = -0.35 * sin(t * 11);
      right[0] = -left[0];
      break;
    case "jailed":
    case "sorry":
      body[0] = 0.07;
      head[0] = 0.26;
      head[2] = -0.08;
      left[0] = right[0] = -0.59;
      foreL[2] = -0.25;
      foreR[2] = 0.25;
      break;
    case "grab":
    case "spin":
    case "toss":
      left[0] = right[0] = -1.29;
      foreL[0] = foreR[0] = -0.35;
      break;
    case "carry":
    case "catchAndSlam":
      left[0] = right[0] = -2.44;
      foreL[0] = foreR[0] = -0.18;
      left[2] = -0.12;
      right[2] = 0.12;
      break;
    case "kick": {
      const boot = sin(PI * clamp(t / 0.22));
      legR[0] = -1.27 * boot;
      left[0] = -0.46 * boot;
      right[0] = 0.51 * boot;
      body[0] = -0.14 * boot;
      break;
    }
    case "throwPlaster": {
      const flick = clamp(t / 0.19);
      body[2] = 0.19 - 0.27 * flick;
      body[0] = -0.09 + 0.24 * flick;
      left[0] = -0.57;
      right[0] = 0.26 - 1.48 * flick;
      foreR[0] = -1.01 + 0.88 * flick;
      cape[0] = -0.46;
      break;
    }
    case "cheer":
    case "swapIn":
      body[2] = 0.11 * sin(t * 9.5);
      head[0] = -0.14;
      left[2] = 1.23 + 0.31 * sin(t * 9.5);
      right[2] = -1.23 + 0.31 * sin(t * 9.5);
      foreL[0] = foreR[0] = -0.32;
      break;
  }
  return o;
}

const rotate = new Matrix4(), pivot = new Matrix4();
const down = new Vector3(0, -1, 0), one = new Vector3(1, 1, 1), q = new Quaternion();
const shoulder = new Vector3(), at = new Vector3(), dir = new Vector3(), bow = new Vector3();
const elbow = new Vector3(), wrist = new Vector3(), saved = new Vector3(), bind = new Vector3(), aim = new Vector3();
const ARM = [
  { arm: J.armL, fore: J.foreL, paw: J.pawL, tip: J.tipL, side: 1 },
  { arm: J.armR, fore: J.foreR, paw: J.pawR, tip: J.tipR, side: -1 },
] as const;
const PARENTS = [
  -1, J.body, J.body, J.body, -1, -1, J.body, J.head, J.armL, J.armR, J.foreL, J.foreR, J.pawL, J.pawR,
] as const;

function snap(bone: Matrix4, joint: readonly [number, number, number], to: Vector3, turn: Quaternion): void {
  bone.compose(to, turn, one).multiply(pivot.makeTranslation(-joint[0], -joint[1], -joint[2]));
}

/** Stop the paw before the center of the wound so the matched silhouette stays in view. */
function indicate(bones: Matrix4[], need: number, amount: number): void {
  const a = ARM[need === 3 ? 0 : 1];
  const sh = JOINT[a.arm], el = JOINT[a.fore], wr = JOINT[a.paw];
  shoulder.fromArray(sh).applyMatrix4(bones[J.body]);
  at.fromArray(WOUNDS[need].at).applyMatrix4(bones[WOUND_BONES[need]]);
  const lengthA = bind.fromArray(el).sub(saved.fromArray(sh)).length();
  const lengthB = bind.fromArray(wr).sub(saved.fromArray(el)).length();
  dir.copy(at).sub(shoulder);
  const d = Math.min(lengthA + lengthB - 0.014, Math.max(0.31, dir.length() - 0.49));
  dir.normalize();
  const along = (lengthA ** 2 - lengthB ** 2 + d ** 2) / (2 * d), bend = Math.sqrt(Math.max(0, lengthA ** 2 - along ** 2));
  bow.set(a.side * 0.35, -0.53, 0.98);
  bow.addScaledVector(dir, -dir.dot(bow)).normalize();
  elbow.copy(shoulder).addScaledVector(dir, along).addScaledVector(bow, bend);
  wrist.copy(shoulder).addScaledVector(dir, d);
  elbow.lerp(saved.fromArray(el).applyMatrix4(bones[a.arm]), 1 - amount);
  wrist.lerp(saved.fromArray(wr).applyMatrix4(bones[a.fore]), 1 - amount);

  bind.fromArray(el).sub(saved.fromArray(sh)).normalize();
  aim.copy(elbow).sub(shoulder).normalize();
  snap(bones[a.arm], sh, shoulder, q.setFromUnitVectors(bind, aim));
  bind.fromArray(wr).sub(saved.fromArray(el)).normalize();
  aim.copy(wrist).sub(elbow).normalize();
  snap(bones[a.fore], el, elbow, q.setFromUnitVectors(bind, aim));
  aim.copy(at).sub(wrist).normalize();
  q.setFromUnitVectors(down, aim);
  snap(bones[a.paw], wr, wrist, q);
  bones[a.tip].copy(bones[a.paw]);
}

export function bend(bones: Matrix4[], now: Pose, target: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (target[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z)
      .multiply(rotate.makeRotationY(turn[1]))
      .multiply(rotate.makeRotationZ(turn[2]))
      .multiply(rotate.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    const parent = PARENTS[i];
    if (parent >= 0) bones[i].premultiply(bones[parent]);
  });
  bones[J.tipL].makeScale(0.001, 0.001, 0.001);
  bones[J.tipR].makeScale(0.001, 0.001, 0.001);
  if (target.point) indicate(bones, target.point.need, target.point.amount);
}
