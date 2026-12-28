/** Old Bubbles turns from the waist. The beard follows the head, and the
 * slippers have independent pivots so the big tail can swing between them. */
import { Matrix4, type Vector3 } from "three";
import type { MoodName } from "../../bricks/face.ts";
import { HOOK, J, JOINT } from "./model.ts";

export type Pose = [number, number, number][];
const { sin, cos, PI } = Math;
type Strain = { tension?: number; quiet?: boolean };

export function moodOf(act: string, k: number): MoodName {
  switch (act) {
    case "enter": return "proud";
    case "swim": return "smug";
    case "taut": case "reel": return "angry";
    case "leap": return k < .27 ? "angry" : "shout";
    case "bank": return "scared";
    case "slip": case "net": return k < .65 ? "scared" : "sad";
    case "carried": return "scared";
    case "flying": case "dizzy": return "dizzy";
    case "jailed": return "sad";
    default: return "smug";
  }
}

export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, x: Strain = {}): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]);
  const [body, head, left, right, foot, other, cape, tail, beard, crest] = o;
  const q = x.quiet ? .35 : 1, breath = sin(time * 3.5), beat = way * 3.2, swing = sin(beat) * fast;
  const wave = sin(time * 4.2 + beat * .5), tension = Math.max(0, Math.min(1, x.tension ?? 0));
  body[0] = breath * .054 * q + .127 * fast;
  body[1] = swing * .16;
  head[0] = -.04 - breath * .046 * q;
  head[1] = -.72 * body[1] + .112 * q * sin(time * 1.93);
  foot[0] = swing * .84; other[0] = -foot[0];
  left[1] = -swing * .52; right[1] = -swing * .52;
  left[2] = .13 + q * .184 * wave; right[2] = -left[2];
  tail[1] = q * (.36 * wave + .32 * cos(beat) * fast);
  tail[2] = -.18 * tail[1];
  beard[0] = q * .1 * cos(time * 3.5);
  crest[0] = -.08 + breath * .08;
  cape[0] = .12 + .32 * fast;
  if (act === "enter" || act === "cheer" || act === "swapIn") {
    left[2] = 1.11; right[2] = -1.11; body[0] -= .117;
    head[2] = .105; tail[0] = .19;
  }
  if (act === "taut" || act === "reel" || act === "pull") {
    const heave = sin(t * 7), strain = .25 + .75 * tension;
    body[0] = -.30 * strain + .07 * heave * q;
    head[0] = .14 + .048 * sin(t * 21) * q * strain;
    left[1] = .57 * strain; right[1] = -.63 * strain;
    left[2] = .61 * strain; right[2] = -.37 * strain;
    tail[0] = -.74 * strain; tail[1] *= .33;
    crest[0] = .26 * strain; beard[0] = -.36 * strain;
    foot[0] = -.39; other[0] = .13;
  }
  if (act === "leap" || act === "cast" || act === "toss") {
    // Arch up at takeoff, fan out at the apex, then lead with the nose.
    const arch = sin(PI * k), turn = cos(PI * k);
    body[0] = -.45 * turn; body[2] = .22 * arch;
    head[0] = .187 * turn; head[2] = -.16 * arch;
    left[2] = .926 + .42 * arch; right[2] = -.74 - .38 * arch;
    tail[0] = -.81 * turn; tail[1] = -.89 * arch;
    foot[0] = -.84 * arch; other[0] = .73 * arch;
    beard[0] = -.61 * turn; crest[0] = -.57 * arch;
  }
  if (act === "net" || act === "slip" || act === "bank") {
    const flop = q * sin(k * PI * 4) * (1 - k);
    body[2] = -.374 + .31 * flop; head[2] = .19 - .26 * flop;
    left[2] = .65 + .53 * flop; right[2] = -.39 + .47 * flop;
    tail[0] = -.46 + .61 * flop; beard[2] = .33; foot[0] = -.68; other[0] = -.29;
  }
  if (["dizzy", "carried", "flying", "squashed", "hurt"].includes(act)) {
    body[2] = .17 * sin(t * 4); head[2] = .29 * sin(t * 4 + 1);
    left[2] = -.41; right[2] = .39; tail[0] = -.78; crest[0] = -.68;
    beard[2] = -.26 * cos(t * 4); foot[0] = -.31; other[0] = -.11;
  }
  if (act === "jailed" || act === "sorry") {
    head[0] = .195; left[2] = -.51; right[2] = .51; tail[0] = -.81; crest[0] = -.87;
  }
  if (act === "grab" || act === "spin" || act === "carry" || act === "catchAndSlam") {
    left[1] = -.98; right[1] = .98;
    left[2] = act === "grab" ? .39 : 1.47; right[2] = -left[2];
  }
  if (act === "kick") {
    other[0] = -1.44 * sin(Math.min(1, t / .21) * PI);
    body[2] = -.26; right[2] = -.89;
  }
  return o;
}

const m = new Matrix4(), pivot = new Matrix4();
const parents = [-1, J.body, J.body, J.body, -1, -1, J.body, J.body, J.head, J.body];

export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (let a = 0; a < 3; a++) turn[a] += (to[i][a] - turn[a]) * soft;
    const [x, y, z] = JOINT[i];
    bones[i].makeTranslation(x, y, z)
      .multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0]))
      .multiply(pivot.makeTranslation(-x, -y, -z));
    if (parents[i] >= 0) bones[i].premultiply(bones[parents[i]]);
  });
}

/** In figure space. Apply the stand or hero matrix to get the moving world anchor. */
export function hookPoint(bones: Matrix4[], out: Vector3): Vector3 {
  return out.set(...HOOK).applyMatrix4(bones[J.head]);
}
