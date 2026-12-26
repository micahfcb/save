import { HERO_H, STEP, type Boss, type V3 } from "../../contract.ts";
import { END } from "../../worlds/snowbowl.ts";
import { isFree } from "../ground.ts";
import { clamp, hyp } from "../math.ts";
import { active, at, type Body, type World } from "../world.ts";

/**
 * World `snowbowl`: the football. Whoever stands where it lands catches it, and whoever walks over it picks it up: no button. The played hero carries it over his head, also after a switch.
 * It is home in the golden end zone. In the waves it lies on the field (levels/snowbowl.ts), at the boss he throws it (cheese.ts).
 *
 * THE PART "ball", act: none. hand (somebody of the boss holds it). air `dur` (it flies in an arc to x.gox, x.goz). loose (it lies there). held (over the head of unit x.who).
 * pop 0.5 (it jumps out of his hands). spike 0.9 (thrown on the ground at a touchdown, and it bounces high).
 * X: who (id of the hero who has it, or 0), gox, goz (where it lands), fx, fy, fz (where it came from).
 */
export type Part = NonNullable<Boss["parts"]>[number];
export const BALL_X = { who: 0, gox: 0, goz: 0, fx: 0, fy: 0, fz: 0 };
export const CATCH = { /** Radius of the ring. */ r: 2.4, pick: 1.7, high: 7.5, pop: 0.5, spike: 0.9 };

export function goBall(p: Part, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
/** It flies from where it is now to there. */
export function throwBall(p: Part, x: Record<string, number>, to: { x: number; z: number }, dur: number): void {
  x.fx = p.pos[0];
  x.fy = p.pos[1];
  x.fz = p.pos[2];
  x.gox = to.x;
  x.goz = to.z;
  x.who = 0;
  goBall(p, "air", dur);
}
const able = (u: Body) => u.act !== "squashed" && u.act !== "turned" && u.carries === undefined;
export const isHome = (p: V3): boolean => p[2] < END.z && Math.abs(p[0]) < END.half + 0.5;
/** Somebody carries it into the end zone: it is over with this ball. */
export function spike(p: Part, x: Record<string, number>): void {
  x.who = 0;
  goBall(p, "spike", CATCH.spike);
}
/** One step. What happened: "catch", "pick", "drop", "land", or "". */
export function stepBall(w: World, p: Part, x: Record<string, number>): string {
  p.t += STEP;
  const a = active(w);
  if (p.act === "air" || p.act === "pop") {
    const k = clamp(p.t / p.dur, 0, 1);
    const high = p.act === "air" ? CATCH.high : 1.4;
    p.pos[0] = x.fx + (x.gox - x.fx) * k;
    p.pos[2] = x.fz + (x.goz - x.fz) * k;
    p.pos[1] = x.fy + (0.4 - x.fy) * k + high * 4 * k * (1 - k);
    p.heading += 9 * STEP;
    if (k < 1) return "";
    const caught = p.act === "air" && able(a) && hyp(a.pos[0] - x.gox, a.pos[2] - x.goz) < CATCH.r;
    if (caught) return take(p, x, a, "catch");
    goBall(p, "loose");
    return "land";
  }
  if (p.act === "loose") {
    p.pos[1] = 0.4;
    return able(a) && hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) < CATCH.pick ? take(p, x, a, "pick") : "";
  }
  if (p.act === "held") {
    const u = w.byId.get(x.who);
    // After a switch the friend has it.
    if (u && u.id !== a.id && u.mind.team && able(a)) x.who = a.id;
    const h = w.byId.get(x.who)!;
    if (!able(h)) {
      drop(w, p, x, h.pos);
      return "drop";
    }
    p.pos[0] = h.pos[0];
    p.pos[1] = h.pos[1] + HERO_H + 0.35;
    p.pos[2] = h.pos[2];
    p.heading = h.heading;
  }
  if (p.act === "spike") {
    const k = clamp(p.t / p.dur, 0, 1);
    p.pos[1] = k < 0.2 ? p.pos[1] * 0.7 + 0.1 : 0.4 + 16 * (k - 0.2) * (1.05 - k);
    if (k >= 1) goBall(p, "none");
  }
  return "";
}
function take(p: Part, x: Record<string, number>, u: Body, how: string): string {
  x.who = u.id;
  goBall(p, "held");
  p.pos = at([u.pos[0], u.pos[1] + HERO_H + 0.35, u.pos[2]]);
  return how;
}
/** It jumps some steps back, away from the end zone, to a free place. */
function drop(w: World, p: Part, x: Record<string, number>, from: V3): void {
  let gx = from[0];
  let gz = from[2] + 3;
  for (let i = 0; i < 12; i++) {
    const h = (w.rnd() - 0.5) * 2.4;
    const tx = from[0] + Math.sin(h) * 3;
    const tz = Math.min(13, from[2] + Math.cos(h) * 3);
    if (!isFree(w.ground, tx, tz, 1)) continue;
    gx = tx;
    gz = tz;
    break;
  }
  x.fx = from[0];
  x.fy = HERO_H;
  x.fz = from[2];
  x.gox = gx;
  x.goz = gz;
  x.who = 0;
  goBall(p, "pop", CATCH.pop);
}
