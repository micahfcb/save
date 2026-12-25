import { STEP } from "../contract.ts";
import { breathe, helpOut } from "./cheek.ts";
import { drop } from "./carry.ts";
import { teacher } from "./crooks/shield.ts";
import { headingOf } from "./math.ts";
import { CAUGHT } from "./tuning.ts";
import { active, at, flatDist, isFit, say, setAct, units, type Body, type World } from "./world.ts";

/** Being hit, the crack, playing for the bad guys, rescue, and who is played next. */

/** After so many seconds of nothing but hammering, or of nobody at the glass, with the crooks fully cheeky (cheek.ts), one hit is enough. So such a run comes to its end. */
const ENOUGH = 60;
/** A hit that has landed. `by` names it, see `turnedBy` in the contract. True when it counted. */
export function hitHero(w: World, u: Body, by: string): boolean {
  if (u.side !== "hero" || u.act === "turned" || u.act === "squashed" || u.mind.safe > 0) return false;
  drop(w, u);
  u.mind.wx = 0;
  u.mind.wz = 0;
  // The crowd is only squashed. The five get a crack first, and only the second hit turns them.
  if (!u.mind.team) {
    u.mind.safe = CAUGHT.squash + CAUGHT.safe;
    setAct(u, "squashed", CAUGHT.squash);
    say(w, { type: "squashed", unit: u.id, pos: at(u.pos) });
    return true;
  }
  if (!u.cracked && w.cheek.long < ENOUGH) {
    u.cracked = true;
    u.mind.heal = w.tune.heal;
    u.mind.safe = CAUGHT.squash + CAUGHT.safe;
    setAct(u, "squashed", CAUGHT.squash);
    say(w, { type: "squashed", unit: u.id, pos: at(u.pos) });
    return true;
  }
  w.state.turnedBy = by;
  turnHero(w, u);
  return true;
}

export function turnHero(w: World, u: Body): void {
  if (u.id === w.state.active || u.kind !== "pal") w.state.score.turned++;
  setAct(u, "turned");
  u.cracked = false;
  u.mind.a = 1.5;
  u.mind.b = 0;
  say(w, { type: "turned", unit: u.id, pos: at(u.pos) });
  if (u.id === w.state.active) helpOut(w);
  breathe(w);
  if (u.id === w.state.active) {
    const next = nextHero(w, u);
    if (next) play(w, next);
  }
  choosePartner(w);
}

export function rescue(w: World, u: Body): void {
  setAct(u, "cheer", 0.6);
  u.cracked = false;
  breathe(w);
  u.mind.safe = CAUGHT.rescueSafe;
  say(w, { type: "rescued", unit: u.id, pos: at(u.pos) });
  choosePartner(w);
}

/** A named hero first, then the nearest pal. */
function nextHero(w: World, from: Body): Body | undefined {
  let best: Body | undefined;
  let value = Infinity;
  for (const u of units(w)) {
    if (u.id === from.id || !isFit(u) || u.act === "catchAndSlam") continue;
    const v = flatDist(u.pos, from.pos) + (u.kind === "pal" ? 100 : 0);
    if (v < value) {
      value = v;
      best = u;
    }
  }
  return best ?? units(w).find((u) => u.id !== from.id && isFit(u));
}
/** Who comes with swap. A named hero takes the place back from a pal. */
export function choosePartner(w: World): void {
  const s = w.state;
  const now = s.partner === null ? undefined : w.byId.get(s.partner);
  if (now && isFit(now) && now.id !== s.active && now.kind !== "pal") return;
  // He is about to catch somebody. Afterwards he is asked again (stepSlam).
  if (now && isFit(now) && now.id !== s.active && (now.act === "catchAndSlam" || w.flights.some((f) => f.route === "partner"))) return;
  const a = active(w);
  const next = nextHero(w, a);
  if (now && isFit(now) && now.id !== s.active && next && next.kind === "pal") return;
  s.partner = next && next.id !== a.id ? next.id : null;
}
export function play(w: World, u: Body): void {
  const s = w.state;
  const from = s.active;
  if (from === u.id) return;
  s.active = u.id;
  s.aim = null;
  const old = w.byId.get(from)!;
  if (old.act === "spin" || old.act === "carry") setAct(old, "carry");
  if (u.act !== "squashed" && u.act !== "catchAndSlam") setAct(u, "swapIn", 0.18);
  u.mind.safe = Math.max(u.mind.safe, 1);
  // In the lesson of world 6 he stops and faces the crook, also when he was still on his way behind him.
  const lid = teacher(w);
  if (lid) {
    u.heading = headingOf(lid.pos[0] - u.pos[0], lid.pos[2] - u.pos[2]);
    u.mind.vx = u.mind.vz = u.mind.wx = u.mind.wz = 0;
  }
  // Otherwise he keeps the speed that he had, so the change does not stop him.
  s.partner = isFit(old) ? from : null;
  choosePartner(w);
  say(w, { type: "swap", from, to: u.id });
}

/** Cracks heal, safety runs out. */
export function stepHealth(u: Body): void {
  const m = u.mind;
  if (m.safe > 0) m.safe = Math.max(0, m.safe - STEP);
  if (u.cracked) {
    m.heal -= STEP;
    if (m.heal <= 0) u.cracked = false;
  }
}

export const allTurned = (w: World) => units(w).every((u) => !u.mind.team || u.act === "turned");
