import { BALL } from "../tuning.ts";
import { at, say, setAct, type Body, type World } from "../world.ts";
import { endWarning } from "../danger.ts";

/** What can happen to any crook. Only these functions take him out of his own brain, so nothing is left behind. */

/** Ends an attack that has begun, with its sign on the ground. */
export function calm(w: World, u: Body): void {
  if (u.act === "windup" || u.act === "lunge") {
    endWarning(w, u.mind.mark);
  }
  u.mind.wx = 0;
  u.mind.wz = 0;
}
export function makeDizzy(w: World, u: Body): void {
  calm(w, u);
  setAct(u, "dizzy", BALL.dizzy + w.tune.dizzyMore);
  say(w, { type: "dizzy", unit: u.id, pos: at(u.pos) });
}
export function makeStuck(w: World, u: Body, dur: number): void {
  calm(w, u);
  setAct(u, "stuck", dur + w.tune.dizzyMore);
}
/** Back on his feet: he runs away first, whatever his kind. mind.a is his breath, or the length of a dash. */
export function wake(w: World, u: Body): void {
  setAct(u, "flee", 0);
  u.mind.a = 1.4;
  u.mind.b = 0;
  u.mind.think = 0;
  say(w, { type: "wokeUp", unit: u.id });
}
