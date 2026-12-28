/** Turns of the joints for each act, in radians. */
import { Matrix4 } from "three";
import { JOINT } from "./model.ts";

/** Body, head, left arm, right arm, left leg, right leg, cape: turn around x (nod), y, z (tip). */
export type Pose = [number, number, number][];
const { sin } = Math;
export function pose(act: string, t: number, k: number, way: number, fast: number, time: number): Pose {
  const o: Pose = JOINT.map(() => [0, 0, 0]), [body, head, armL, armR, legL, legR, cape] = o, swing = sin(way * 2.4) * fast;
  body[0] = 0.03 * sin(time * 2.2) + 0.12 * fast; legL[0] = 0.7 * swing; legR[0] = -0.7 * swing; armL[0] = -0.6 * swing; armR[0] = 0.6 * swing; armL[2] = 0.2; armR[2] = -0.2; cape[0] = 0.1 + 0.6 * fast;
  if(act==="skate"||act==="windup"){
    const f=sin(time*8);
    body[0]=.366;body[2]=.168*f;head[0]=-.267;
    legL[2]=.39*Math.max(0,f);legR[2]=.39*Math.min(0,f);
    armL[2]=.633;armR[2]=-.633;armL[0]=1.245*f;armR[0]=-armL[0];
  }
  if(act==="wait"){armL[2]=1.44+.28*sin(time*5);head[2]=-.147;}
  if(act==="crash"){armL[2]=1.98;armR[2]=-1.98; body[0]=-.44;head[2]=.345*sin(time*19);}
  if (act === "strike" || act === "windup") { armL[0] = armR[0] = -2.7 + 0.1 * sin(time * 24); body[0] = -0.15; }
  if (act === "stuck") { armL[2] = 1.4 + 0.5 * sin(time * 14); armR[2] = -1.4 + 0.5 * sin(time * 14); body[2] = 0.12 * sin(time * 10); head[1] = 0.4 * sin(time * 6); }
  if (act === "free" || act === "enter" || act === "cheer") { armL[2] = 2.5; armR[2] = -2.5; }
  if (act === "hurt") { body[0] = -0.5 * sin(k * 3.1); head[0] = -0.4; armL[0] = armR[0] = -1.2; }
  if (act === "dizzy" || act === "carried" || act === "flying" || act === "squashed") { body[2] = 0.16 * sin(t * 4); head[2] = 0.3 * sin(t * 4 + 1); armL[2] = 0.7; armR[2] = -0.7; }
  if (act === "jailed" || act === "sorry") { head[0] = 0.35; armL[0] = armR[0] = -1.1; armL[2] = -0.35; armR[2] = 0.35; }
  if (act === "grab" || act === "toss" || act === "spin") armL[0] = armR[0] = -1.6;
  if (act === "carry" || act === "catchAndSlam") armL[0] = armR[0] = -2.9;
  if (act === "kick") { legR[0] = -1.4 * sin(Math.min(1, t / 0.2) * 3.1); armL[0] = -0.8; armR[0] = 0.6; }
  return o;
}
const m = new Matrix4(), t = new Matrix4();
/** Head, arms and legs hang on the body. */
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => { for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft; const [x, y, z] = JOINT[i]; bones[i].makeTranslation(x, y, z).multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(t.makeTranslation(-x, -y, -z)); if (i && i !== 4 && i !== 5) bones[i].premultiply(bones[0]); });
}
