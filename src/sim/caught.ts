import { HEARTS, STEP } from "../contract.ts";
import { breathe, helpOut } from "./cheek.ts";
import { drop } from "./carry.ts";
import { teacher } from "./crooks/shield.ts";
import { headingOf } from "./math.ts";
import { CAUGHT } from "./tuning.ts";
import { active, at, flatDist, isFit, say, setAct, units, type Body, type World } from "./world.ts";

/** Being hit, danger, playing for the bad guys, rescue, and who is played next. */

const TOGETHER = 0.5;
/** A hit that has landed. `by` names it, see `turnedBy` in the contract. True when it counted. */
export function hitHero(w: World, u: Body, by: string): boolean {
  if (u.side !== "hero" || u.act === "turned" || u.act === "squashed" || u.mind.safe > 0) return false;
  drop(w, u);
  u.mind.wx = 0;
  u.mind.wz = 0;
  // The crowd is only squashed, and so are friends who are caught together with somebody of the five: one attack costs one hit.
  // For the five each hit counts, and the last one turns them.
  const together = u.id !== w.state.active && w.state.time - w.hitAt < TOGETHER && w.cheeky < 0.5;
  if (!u.mind.team || together) {
    u.mind.safe = CAUGHT.squash + CAUGHT.safe;
    setAct(u, "squashed", CAUGHT.squash);
    say(w, { type: "squashed", unit: u.id, pos: at(u.pos) });
    return true;
  }
  w.hitAt = w.state.time;
  setHearts(u, (u.hearts ?? HEARTS) - 1);
  if (u.hearts! > 0) {
    u.mind.spared = w.tune.spared;
    breathe(w);
    u.mind.safe = CAUGHT.squash + CAUGHT.safe;
    setAct(u, "squashed", CAUGHT.squash);
    say(w, { type: "squashed", unit: u.id, pos: at(u.pos) });
    return true;
  }
  w.state.turnedBy = by;
  turnHero(w, u);
  return true;
}

function setHearts(u: Body, n: number): void {
  u.hearts = Math.max(0, Math.min(HEARTS, n));
  u.cracked = u.hearts === 1;
}
/** He threw somebody into the jail: that ends his danger. */
export function mend(w: World, id: number): void {
  const u = w.byId.get(id);
  if (!u?.mind.team || u.act === "turned" || (u.hearts ?? HEARTS) >= HEARTS) return;
  setHearts(u, u.hearts! + 1);
  breathe(w);
  say(w, { type: "heart", unit: u.id, pos: at(u.pos), hearts: u.hearts! });
}
/** At a new wave and at a new stage of the boss all are well again. */
export function mendAll(w: World): void {
  for (const u of units(w)) if (u.mind.team && u.act !== "turned") setHearts(u, HEARTS);
  breathe(w);
}

export function turnHero(w: World, u: Body): void {
  if (u.id === w.state.active || u.kind !== "pal") w.state.score.turned++;
  setAct(u, "turned");
  setHearts(u, 0);
  // Whoever only hammers does not free him again by luck, in the same moment.
  u.mind.safe = CAUGHT.mask * w.cheeky;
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
  if (u.mind.team) setHearts(u, HEARTS);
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
  breathe(w);
  say(w, { type: "swap", from, to: u.id });
}

/** The safe time runs out, and so does the time in which a boss leaves him alone. */
export function stepHealth(u: Body): void {
  const m = u.mind;
  if (m.safe > 0) m.safe = Math.max(0, m.safe - STEP);
  if (m.spared > 0) m.spared = Math.max(0, m.spared - STEP);
}

export const allTurned = (w: World) => units(w).every((u) => !u.mind.team || u.act === "turned");
