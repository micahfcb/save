/** How the parts of Zorp stand together for one pose. The boss and the hero of the same name use it. */
import { Matrix4, Vector4 } from "three";
import { spot } from "../../worlds/bunkship/forge.ts";
import { ARM, BODY, BOOT, BROW, CAPE, DOME, EYES, FEELER, GRIN, HEAD, HIP, LEG, LID, LIPS, MOUTH, NECK, PUPIL, ROOT, SHOE, SHOULDER } from "./body.ts";

/**
 * a0, a1: how high the arms are, 0 down, 1 straight up. f0, f1: how far to the front. out: away from the body. l0, l1: legs, plus is to the front. sit: knees bent. lean, tilt: the whole body. nod, turn: the head. squash: plus is low.
 * gx, gy: where he looks. lid: 0 open, 1 shut. slant: brows, plus is grim. up: brows up. jaw: mouth. sad: the shut mouth hangs. fly: the blanket. glow: the lights of his feelers.
 */
export type Pose = { a0: number; a1: number; f0: number; f1: number; out: number; l0: number; l1: number; lean: number; tilt: number; nod: number; turn: number; squash: number; gx: number; gy: number; lid: number; slant: number; up: number; jaw: number; sad: number; fly: number; glow: number; swirl: number; pupil: number };
export const CALM: Pose = { a0: 0.05, a1: 0.05, f0: 0.05, f1: 0.05, out: 0.22, l0: 0, l1: 0, lean: 0, tilt: 0, nod: 0, turn: 0, squash: 0, gx: 0, gy: 0, lid: 0.10, slant: 0, up: 0.1, jaw: 0, sad: 0, fly: 0.05, glow: 0.2, swirl: 0, pupil: 1 };
export type Wear = { time: number; /** Slippers, boots, or only socks. */ feet: "shoe" | "boot" | "sock" };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sin = Math.sin, trunk = new Matrix4(), head = new Matrix4(), eye = new Matrix4(), more = new Matrix4();
export function pose(part: Matrix4[], lit: number[], cape: Vector4, p: Pose, { time, feet }: Wear): void {
  const low = p.squash * 0.35, wide = 1 + p.squash * 0.18; trunk.copy(spot(0, 0.30 - low, 0, 0, [wide, 1 - p.squash * 0.25, wide], p.lean, p.tilt)).multiply(more.makeTranslation(0, -0.30, 0)); part[BODY].copy(trunk);
  head.copy(trunk).multiply(spot(DOME[0], DOME[1] - 0.09, DOME[2], p.turn, 1, p.nod, 0.4 * p.tilt)); part[HEAD].copy(head); const on = (m: Matrix4) => m.premultiply(head), open = clamp(p.jaw);
  if (open < 0.07) { part[MOUTH].makeScale(0, 0, 0); on(part[GRIN].copy(spot(LIPS[0], LIPS[1] + (p.sad > 0.5 ? -0.03 : 0), LIPS[2], 0, [1 - 0.25 * p.sad, 1 - 1.9 * p.sad, 1], 0.28))); } else { part[GRIN].makeScale(0, 0, 0); on(part[MOUTH].copy(spot(LIPS[0], LIPS[1] + 0.02 - 0.03 * open, LIPS[2] + 0.005 - 0.02 * open, 0, [0.75 + 0.35 * open, 0.35 + 0.9 * open, 1], 0.30))); }
  for (const i of [0, 1]) {
    const s = i ? -1 : 1, [ex, ey, ez] = EYES[i], c = time * 7 + i * 2, gx = p.swirl ? 0.5 * Math.cos(c) : p.gx * 0.48, gy = p.swirl ? 0.5 * sin(c) : p.gy * 0.42; eye.copy(spot(ex, ey, ez, s * 0.30)); on(part[PUPIL + i].copy(spot(0, 0, 0, gx - s * 0.14, 1, -gy)).multiply(more.makeScale(p.pupil, p.pupil, 1)).premultiply(eye)); on(part[LID + i].copy(spot(0, 0, 0, 0, 1, -0.95 + 2.2 * p.lid)).premultiply(more.makeRotationZ(-s * p.slant * 0.45)).premultiply(eye));
    on(part[BROW + i].copy(spot(ex * 1.05, ey + 0.225 + 0.05 * p.up - 0.04 * p.lid, ez - 0.02, s * 0.30, 1, -0.35, s * p.slant * 0.6))); on(part[FEELER + i].copy(spot(s * ROOT[0], ROOT[1] - 0.03, ROOT[2], 0, 1, 0.12 * sin(time * 3.1 + i), s * (-0.10 + 0.16 * sin(time * 2.3 + i * 2))))); lit[FEELER + i] = p.glow * (0.8 + 0.2 * sin(time * 5 + i));
    const a = i ? p.a1 : p.a0, fr = i ? p.f1 : p.f0; part[ARM + i].copy(spot(s * SHOULDER[0], SHOULDER[1], SHOULDER[2], 0, 1, -fr * 1.5, s * (0.10 + p.out * 0.7 + a * 2.55))).premultiply(trunk);
    const l = i ? p.l1 : p.l0, leg = spot(s * HIP[0], HIP[1] - low * 0.2, HIP[2], s * 0.12, [1, 1 - clamp(p.squash, -0.2, 0.8) * 0.4, 1], -l); part[LEG + i].copy(leg); const foot = leg.clone().multiply(more.makeTranslation(0, -0.36, 0)); if (feet === "shoe") { part[SHOE + i].copy(foot); part[BOOT + i]?.makeScale(0, 0, 0); } else { part[SHOE + i].makeScale(0, 0, 0); if (feet === "boot") part[BOOT + i].copy(foot); }
  }
  part[CAPE].copy(trunk).multiply(spot(NECK[0], NECK[1] + 0.02, NECK[2] + 0.10, 0, 1, 0.05)); cape.set(p.fly, time, 0, 0);
}
