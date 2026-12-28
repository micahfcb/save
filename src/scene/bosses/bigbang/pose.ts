/** How the parts of the Big Bang stand together: eyes, brows, mouth, flames, gloves and boots for one pose. The boss and the hero of the same name use it. */
import { Matrix4, Vector3 } from "three";
import { spot } from "../../worlds/bang/forge.ts";
import { BALL, BROW, CHEEK, EYES, FOOT, GRIN, HAND, LID, LIPS, MANE, MANES, MID, MOUTH, PUPIL } from "./body.ts";

/** gx, gy: where he looks. lid: 0 open, 1 shut. slant: brows, plus is grim. up: brows up. jaw: how far the mouth is open, wide: how wide. pupil: size. mane: how long the flames are. squash: plus is low. h0, h1: height of the hands, 0 at his feet, 1 above him. spread: how far from him. front: before his face. */
export type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; jaw: number; wide: number; pupil: number; mane: number; squash: number; h0: number; h1: number; spread: number; front: number; swirl: number; shake: number; tilt: number; nod: number; step: number; puff: number };
export const CALM: Pose = { gx: 0, gy: 0, lid: 0.12, slant: 0.35, up: 0, jaw: 0.10, wide: 1, pupil: 1, mane: 1, squash: 0, h0: 0.42, h1: 0.42, spread: 0.25, front: 0.2, swirl: 0, shake: 0, tilt: 0, nod: 0, step: 0, puff: 0 };
/** `air`: his feet hang down. `sad`: the shut mouth turns down. `stride`: meters that he has walked, in his own size. */
export type Stand = { time: number; tick: number; stride: number; air: boolean; sad: boolean; /** 0 to 1: one boot swings at a ball. */ kick?: number };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sin = Math.sin, ball = new Matrix4(), more = new Matrix4(), turned = new Matrix4(), size3 = new Vector3();
export function pose(part: Matrix4[], lit: number[], p: Pose, { time, tick, stride, air, sad, kick = 0 }: Stand): void {
  const jolt = p.shake * 0.025 * (tick % 2 ? 1 : -1), hop = p.step * 0.10 * Math.abs(sin(stride * 3.2));
  ball.copy(spot(jolt, MID + hop, 0, 0, 1 + 0.07 * p.puff, p.nod, p.tilt)); part[BALL].copy(ball); const on = (m: Matrix4) => m.premultiply(ball);
  for (let i = 0; i < MANES; i++) { const s = 0.90 + 0.17 * (p.mane - 1) + 0.05 * sin(time * 7 + i * 2.1); on(part[MANE + i].makeRotationZ(0.05 * sin(time * 3 + i * 2)).scale(size3.setScalar(s * (0.97 + 0.03 * i)))); lit[MANE + i] = 0.10 + 0.16 * clamp(p.mane - 0.6, 0, 1.2); }
  const open = clamp(p.jaw, 0, 1); if (open < 0.06) { part[MOUTH].makeScale(0, 0, 0); on(part[GRIN].copy(spot(LIPS[0], LIPS[1] - 0.02, LIPS[2] + 0.06, 0, [0.75 * p.wide, sad ? -0.8 : 1, 1], 0.24))); } else { part[GRIN].makeScale(0, 0, 0); on(part[MOUTH].copy(spot(LIPS[0], LIPS[1] + 0.03 + 0.05 * open, LIPS[2] + 0.075 - 0.02 * open, 0, [(0.62 + 0.40 * open) * p.wide, 0.16 + 0.60 * open, 1], 0.30 + 0.06 * open))); }
  for (const i of [0, 1]) {
    const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, c = time * 7 + i * 2, gx = p.swirl ? 0.55 * Math.cos(c) : p.gx * 0.5, gy = p.swirl ? 0.55 * sin(c) : p.gy * 0.42, w = 0.55 + 0.45 * p.pupil, up = 0.10 * clamp(open - 0.5, 0, 1), eye = more.copy(spot(ex, ey + up * 0.4, ez, s * 0.26)); on(part[PUPIL + i].copy(spot(0, 0, 0, gx - s * 0.16, 1, -gy)).multiply(turned.makeScale(w, w, 1)).premultiply(eye));
    on(part[LID + i].copy(spot(0, 0, 0, 0, 1, -0.95 + 2.2 * p.lid)).premultiply(turned.makeRotationZ(-s * p.slant * 0.5)).premultiply(eye)); on(part[BROW + i].copy(spot(ex * 1.05, ey + 0.35 + 0.13 * p.up - 0.09 * p.lid - 0.05 * p.slant, ez + 0.10 - 0.05 * p.up, s * 0.26, 1, -0.25, s * p.slant * 0.62)));
    on(part[CHEEK + i].copy(spot(s * (0.50 + 0.03 * p.puff), -0.10, 0.60 + 0.02 * p.puff, s * 0.75, 1 + 0.9 * p.puff, 0.12))); lit[CHEEK + i] = 0.05 + 0.25 * p.puff;
    const h = i ? p.h1 : p.h0, out = 1.02 + 0.42 * p.spread - 0.55 * Math.max(0, p.front - 0.4), high = 0.25 + 1.75 * h + 0.03 * sin(time * 3 + i * 2), roll = -s * (0.5 * p.spread + 0.25 - 0.9 * Math.max(0, p.front - 0.4)); part[HAND + i].copy(spot(s * out + jolt, high + hop, 0.18 + 0.78 * p.front, -s * 0.35 * p.front, 1.12, h < 0.3 ? 0.7 : 0.05, roll));
    const walk = p.step * sin(stride * 3.2 + (i ? Math.PI : 0)); part[FOOT + i].copy(spot(s * (0.30 + (air ? 0.06 : 0)), (air ? 0.12 : Math.max(0, walk) * 0.16) + (i ? 0.30 * kick : 0), 0.08 + (air ? -0.05 : walk * 0.20) + (i ? 0.75 * kick : 0), s * 0.28, 1, air ? 0.5 : -0.35 * Math.max(0, walk)));
  }
}
