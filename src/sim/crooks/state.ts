import { BALL } from "../tuning.ts";
import { at, say, setAct, type Body, type World } from "../world.ts";
import { endWarning } from "../danger.ts";

/** What can happen to any crook. Only these functions take him out of his own brain, so nothing is left behind. */

/** They have been cheeky for long: they get up sooner. Otherwise somebody who stands and taps keeps the same three down for ever. */
const TOUGH = { grow: 60, part: 0.2 };
export const tough = (w: World) => Math.max(TOUGH.part, 1 - w.cheek.long / TOUGH.grow);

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
  setAct(u, "dizzy", (BALL.dizzy + w.tune.dizzyMore) * tough(w));
  say(w, { type: "dizzy", unit: u.id, pos: at(u.pos) });
}
export function makeStuck(w: World, u: Body, dur: number): void {
  calm(w, u);
  setAct(u, "stuck", (dur + w.tune.dizzyMore) * tough(w));
}
/** Back on his feet: he runs away first, whatever his kind. mind.a is his breath, or the length of a dash. */
export function wake(w: World, u: Body): void {
  setAct(u, "flee", 0);
  u.mind.a = 1.4;
  u.mind.b = 0;
  u.mind.think = 0;
  say(w, { type: "wokeUp", unit: u.id });
}
