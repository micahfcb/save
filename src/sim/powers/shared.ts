import { STEP, type BossId, type PowerShot, type V3 } from "../../contract.ts";
import { shielded } from "../ball.ts";
import { blow, rests } from "../crooks/shield.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo, wrap } from "../math.ts";
import type { Reach } from "../target.ts";
import { BALL } from "../tuning.ts";
import { at, isAwake, say, setAct, units, type Body, type World } from "../world.ts";

/** What all powers of the boss heroes share: whom they reach, their things in the air, and the clocks. Names and times: the table in index.ts. */

export type Shot = PowerShot & {
  /** The use that it belongs to. */
  use: Use;
  /** How far it may go, and how far it is. Whom it follows, or 0. */
  far: number; gone: number; goal: number;
  /** Whom it has met already. */
  met: Set<number>;
};
/** One press of the button. */
export type Use = { by: number; kind: BossId; hits: number; shots: number };
/** For each hero the seconds until his power is ready, and the whole time. */
export type PowerMind = { left: Map<number, number> };
export const createPower = (): PowerMind => ({ left: new Map() });

export type Power = {
  /** Seconds until it is ready again. */
  again: number;
  /** Whom it reaches: see target.ts. */
  reach: Reach;
  /** He holds it himself: when he is hit, it is over. */
  tied?: boolean;
  /** `units` of its shot are caught in it. They fall out dizzy when it ends early. */
  holds?: boolean;
  /** It also gets a crook who holds his lid before him. Only the tests ask: they check it. */
  over?: boolean;
  start(w: World, u: Body, use: Use, goal: Body | undefined): void;
  step(w: World, s: Shot): void;
};

/** Is the way to him free? */
const free = (w: World, u: Body, x: number, z: number) => {
  const dx = x - u.pos[0];
  const dz = z - u.pos[2];
  const d = hyp(dx, dz);
  return d < 0.6 || cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d, BALL.r, "ball") >= d - 0.01;
};
/** All awake crooks whom a power for several can reach, the marked one first, then the nearest. One behind his lid comes last. */
export function inReach(w: World, u: Body, p: Power, first: Body | undefined): Body[] {
  const list: { c: Body; d: number }[] = [];
  for (const c of units(w)) {
    if (!isAwake(c)) continue;
    const x = c.pos[0] - u.pos[0];
    const z = c.pos[2] - u.pos[2];
    const d = hyp(x, z);
    if (d > p.reach.range || !free(w, u, c.pos[0], c.pos[2])) continue;
    list.push({ c, d: c === first ? -1 : shielded(c, x, z) ? d + 100 : d });
  }
  return list.sort((a, b) => a.d - b.d).map((e) => e.c);
}

export function shoot(w: World, use: Use, act: string, pos: V3, heading: number, r: number, dur: number, far = 0, goal = 0): Shot {
  const s: Shot = { id: w.nextId++, by: use.by, kind: use.kind, act, pos: at(pos), vel: [0, 0, 0], heading, r, t: 0, dur, use, far, gone: 0, goal, met: new Set() };
  use.shots++;
  w.state.powers!.push(s);
  return s;
}
export function turnInto(s: Shot, act: string, dur: number): void {
  s.act = act;
  s.t = 0;
  s.dur = dur;
  s.vel[0] = s.vel[1] = s.vel[2] = 0;
}
/** It has reached somebody. False when he holds his lid against it: it clangs. */
export function reach(w: World, s: Shot, c: Body, dx: number, dz: number, lids = false): boolean {
  s.met.add(c.id);
  if (!lids && isAwake(c) && shielded(c, dx, dz)) {
    say(w, { type: "ballBlocked", pos: at(s.pos), why: "shield" });
    blow(w, c);
    // The lid has just come down, so there is time to use it.
    if (rests(c)) w.power.left.set(s.by, Math.min(w.power.left.get(s.by) ?? 0, BALL.quick));
    return false;
  }
  makeDizzy(w, c);
  s.use.hits++;
  return true;
}
export const landed = (w: World, s: Shot) => say(w, { type: "power", unit: s.by, kind: s.kind, what: "hit", pos: at(s.pos), hits: s.use.hits });
/** Everybody round it goes dizzy. */
export function splash(w: World, s: Shot): void {
  const before = s.use.hits;
  for (const c of units(w)) if (isAwake(c) && hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) < s.r) reach(w, s, c, 0, 0, true);
  if (s.use.hits > before) landed(w, s);
}
/** On its way it bends a little toward the one it was meant for, radians per second. */
export function bend(w: World, s: Shot, rate: number, speed: number): void {
  const c = w.byId.get(s.goal);
  if (!c || !isAwake(c)) return;
  const d = hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
  const t = d / speed;
  const h = headingOf(c.pos[0] + c.vel[0] * t - s.pos[0], c.pos[2] + c.vel[2] * t - s.pos[2]);
  if (d < 0.6 || Math.abs(wrap(h - s.heading)) > 1.2) return;
  s.heading = turnTo(s.heading, h, rate * STEP);
  s.vel[0] = dirX(s.heading) * speed;
  s.vel[2] = dirZ(s.heading) * speed;
}
export const busy = (u: Body, dur: number) => setAct(u, "kick", dur);
/** Where he will be when it arrives. */
export function ahead(u: Body, c: Body, speed: number): [number, number] {
  let x = c.pos[0];
  let z = c.pos[2];
  for (let i = 0; i < 3; i++) {
    const t = Math.min(0.8, hyp(x - u.pos[0], z - u.pos[2]) / speed);
    x = c.pos[0] + c.vel[0] * t;
    z = c.pos[2] + c.vel[2] * t;
  }
  return [x, z];
}
