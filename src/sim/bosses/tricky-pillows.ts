import { HERO_H, STEP, type Boss, type V3 } from "../../contract.ts";
import { clamp, distToLine, hyp } from "../math.ts";
import { active, at, type Body, type World } from "../world.ts";

/**
 * The pillows of Blanket Valley.
 *
 * "pile", a heap of pillows as high as a child. act: fat (it stands there, solid). burst 0.9 (somebody ran into it: the feathers fly). limp (a flat rag, nobody sticks in it). puff 0.5 (a kick has fluffed it, and it swells up). none.
 *   In the waves they are low, and heroes fly over them (levels/blanketvalley.ts).
 * "red", the red pillow, act: none. loose (it lies there). held (in front of unit x.who). pop 0.6 (it flies in an arc to x.gox, x.goz).
 */
export type Part = NonNullable<Boss["parts"]>[number];
export const PILE = { /** Nobody walks into it, but horns stick this near to its middle. */ r: 1.5, catch: 2, burst: 0.9, puff: 0.5 };
export const RED = { pick: 1.6, pop: 0.6, high: 2.6 };
export const RED_X = { who: 0, gox: 0, goz: 0, fx: 0, fy: 0, fz: 0 };

export const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
export const isFat = (p: Part) => p.act === "fat" || p.act === "puff";
export function stepPile(p: Part): void {
  p.t += STEP;
  if (p.act === "burst" && p.t >= p.dur) go(p, "limp");
  if (p.act === "puff" && p.t >= p.dur) go(p, "fat");
}
/** The first flat pile that a ball on this way would fluff. */
export const flatOnWay = (piles: readonly Part[], x: number, z: number, tx: number, tz: number, r: number) => piles.find((p) => p.act === "limp" && distToLine(p.pos[0], p.pos[2], x, z, tx, tz) < r);

const able = (u: Body) => u.act !== "squashed" && u.act !== "turned" && u.carries === undefined;
export function popTo(p: Part, x: Record<string, number>, to: V3): void {
  x.fx = p.pos[0];
  x.fy = p.pos[1];
  x.fz = p.pos[2];
  x.gox = to[0];
  x.goz = to[2];
  x.who = 0;
  go(p, "pop", RED.pop);
}
export function take(p: Part, x: Record<string, number>, u: Body): void {
  x.who = u.id;
  go(p, "held");
}
/** One step of the red pillow. What happened: "red" (somebody has it now), "drop", or "". */
export function stepRed(w: World, p: Part, x: Record<string, number>): string {
  p.t += STEP;
  const a = active(w);
  if (p.act === "pop") {
    const k = clamp(p.t / p.dur, 0, 1);
    p.pos[0] = x.fx + (x.gox - x.fx) * k;
    p.pos[2] = x.fz + (x.goz - x.fz) * k;
    p.pos[1] = x.fy + (0.3 - x.fy) * k + RED.high * 4 * k * (1 - k);
    if (k >= 1) go(p, "loose");
    return "";
  }
  if (p.act === "loose") {
    p.pos[1] = 0.3;
    if (!able(a) || hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) > RED.pick) return "";
    take(p, x, a);
    return "red";
  }
  if (p.act !== "held") return "";
  const h = w.byId.get(x.who);
  // After a switch the friend holds it. In a lesson it stays with the teacher.
  if (h && h.id !== a.id && !x.teach && !x.demo && able(a)) x.who = a.id;
  const u = w.byId.get(x.who);
  if (!u || !able(u)) {
    const from = u?.pos ?? p.pos;
    p.pos[1] = HERO_H;
    popTo(p, x, [clamp(from[0] * 0.8, -9, 9), 0, clamp(from[2] * 0.8, -6, 11)]);
    return "drop";
  }
  p.pos[0] = u.pos[0];
  p.pos[1] = u.pos[1];
  p.pos[2] = u.pos[2];
  p.heading = u.heading;
  return "";
}
