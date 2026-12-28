/** Turns of the joints for each act, in radians. */
import { Matrix4 } from "three";
import { JOINT } from "./model.ts";

/** Body, head, left arm, right arm, left leg, right leg, cape: turn around x (nod), y, z (tip). */
export type Pose = [number, number, number][];
const { sin } = Math;
export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]), [body, head, armL, armR, legL, legR, cape] = o, swing = sin(way * 2.4) * fast;
  body[0] = 0.03 * sin(time * 2.2) + 0.12 * fast; legL[0] = 0.7 * swing; legR[0] = -0.7 * swing; armL[0] = -0.6 * swing; armR[0] = 0.6 * swing; armL[2] = 0.2; armR[2] = -0.2; cape[0] = 0.1 + 0.6 * fast;
  if (act === "strike" || act === "windup") { armL[0] = armR[0] = -2.7 + 0.1 * sin(time * 24); body[0] = -0.15; }
  if (act === "stuck") { armL[2] = 1.4 + 0.5 * sin(time * 14); armR[2] = -1.4 + 0.5 * sin(time * 14); body[2] = 0.12 * sin(time * 10); head[1] = 0.4 * sin(time * 6); }
  if (act === "free" || act === "enter" || act === "cheer") { armL[2] = 2.5; armR[2] = -2.5; }
  if (act === "hurt") { body[0] = -0.5 * sin(k * 3.1); head[0] = -0.4; armL[0] = armR[0] = -1.2; }
  if (act === "dizzy" || act === "carried" || act === "flying" || act === "squashed") { body[2] = 0.16 * sin(t * 4); head[2] = 0.3 * sin(t * 4 + 1); armL[2] = 0.7; armR[2] = -0.7; }
  if (act === "jailed" || act === "sorry") { head[0] = 0.35; armL[0] = armR[0] = -1.1; armL[2] = -0.35; armR[2] = 0.35; }
  if (act === "grab" || act === "toss" || act === "spin") armL[0] = armR[0] = -1.6;
  if (act === "carry" || act === "catchAndSlam") armL[0] = armR[0] = -2.9;
  if (act === "kick") { legR[0] = -1.4 * sin(Math.min(1, t / 0.2) * 3.1); armL[0] = -0.8; armR[0] = 0.6; }
  if(act==="bow"||act==="bows"){ body[0]=.89; armL[0]=armR[0]=.88; head[0]=.17; }
  if(act==="hat"){ armL[2]=2.93; o[7][2]=-.62; }
  return o;
}
const m = new Matrix4(), t = new Matrix4();
/** Head, arms and legs hang on the body. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => { for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft; const [x, y, z] = JOINT[i]; bones[i].makeTranslation(x, y, z).multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(t.makeTranslation(-x, -y, -z)); if (i && i !== 4 && i !== 5) bones[i].premultiply(bones[i===7 ? 1 : 0]); });
}

/** The strings drive individual joints. The waist turns around the hips, so the shoes stay planted. */
export function tug(o:Pose,sit:number,bow:number,tip:number){
  o[4][0]=o[5][0]=-1.39*sit;
  o[0][0]=.76*bow-.12*sit;
  o[1][0]=.09*bow-.19*tip;
  o[2][2]=.19+2.85*tip+.42*sit;
  o[3][2]=-.19-.97*tip-.42*sit;
  o[2][0]=-.37*tip+.77*bow;
  o[3][0]=.88*bow;
  o[7][2]=-.77*tip;
}
export function liftHat(bones:Matrix4[],tip:number){
  if(tip>0) bones[7].premultiply(m.makeTranslation(.524*tip,.234*tip,0));
}
