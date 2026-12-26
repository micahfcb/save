import { HERO_H, STEP, type Boss, type V3 } from "../../contract.ts";
import { CUPS } from "../../worlds/lunchbox.ts";
import { DEG, clamp, dirX, dirZ, headingOf, hyp, wrap } from "../math.ts";
import { pushOut } from "../ground.ts";

import { active, at, flatDist, setAct, type Body, type World } from "../world.ts";

/**
 * World "lunchbox": big crumbs in four shapes, and the cups with a hole of that shape. The same in the waves (levels/lunchbox.ts) and at Sir Nugget (nugget.ts).
 *
 * CRUMBS: parts 0 to 3, by shape. `act`: none, out 0.9 (it flies out of him and comes down), lies, held (over the head of the played hero), fly 0.55 (to a cup), back 0.7 (spat out again), in (it sits in its cup).
 * CUPS: parts 4 to 7, by shape. `act`: none, up 0.5 (it hops up), rest, hop 0.75 (to another place), chew 0.6 (a wrong one is in its mouth), spit 0.4, full (the right one is in it), down 0.4 (away). `slot`: its place in the row.
 */
export const SHAPES = ["star", "ring", "dino", "flower"] as const;
export type Part = NonNullable<Boss["parts"]>[number] & { slot: number; fx: number; fy: number; fz: number; tx: number; tz: number; goal: number };
export const N = SHAPES.length;
export const TIME = { out: 0.9, fly: 0.55, back: 0.7, up: 0.5, hop: 0.75, chew: 0.6, spit: 0.4, down: 0.4 };
/** From so far a crumb can be thrown. Whoever points with the thumb needs to be right to `cone`; whoever does not, looks at one, or stands beside it. */
export const REACH = { far: 9.5, cone: 32 * DEG, look: 26 * DEG, beside: 3.4, keeps: 1.2, wait: 0.45 };
/** Height of the hole in a cup. */
export const HOLE = 1.15;
const HIGH = HERO_H + 0.36;

export function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
export function makeParts(): Part[] {
  const part = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0, slot: -1, fx: 0, fy: 0, fz: 0, tx: 0, tz: 0, goal: -1 });
  return [...SHAPES.map((s) => part(`bit-${s}`)), ...SHAPES.map((s) => part(`cup-${s}`))];
}
/** What a hand of crumbs remembers: `held` the crumb in his hands, from 1 on, `aim` the cup that a throw would go to, from 1 on, `since` seconds in his hands. */
export const cupsX = () => ({ held: 0, aim: 0, since: 0, who: 0, last: 0, lastAt: -9 });
export type Tray = { x: Record<string, number>; parts: Part[] };
export type Tell = (what: string, pos: V3) => void;

export const bit = (c: Tray, i: number) => c.parts[i];
export const cup = (c: Tray, i: number) => c.parts[N + i];

export function stand(p: Part, slot: number): void {
  p.slot = slot;
  p.pos = at(CUPS[slot]);
  go(p, "up", TIME.up);
}
/** It comes down there, in an arc. */
export function drop(p: Part, from: V3, to: V3, act = "out", dur = TIME.out): void {
  p.fx = from[0];
  p.fy = from[1];
  p.fz = from[2];
  p.tx = to[0];
  p.tz = to[2];
  p.pos = at(from);
  go(p, act, dur);
}

/** The cup that a throw would go to now, by its shape, or -1. The thumb says which: they stand side by side, so the nearest one would often be the wrong one. */
function aimed(w: World, c: Tray, u: Body): number {
  let off = Infinity;
  let found = -1;
  const want = w.stick ?? u.heading;
  const cone = w.stick === null ? REACH.look : REACH.cone;
  let beside = -1;
  let near = REACH.beside;
  for (let i = 0; i < N; i++) {
    const p = cup(c, i);
    if (p.act !== "rest") continue;
    const d = flatDist(p.pos, u.pos);
    if (d > REACH.far) continue;
    const o = Math.abs(wrap(headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]) - want));
    if (o < cone && o < off) {
      off = o;
      found = i;
    }
    if (d < near) {
      near = d;
      beside = i;
    }
  }
  if (w.stick !== null) {
    if (found >= 0) {
      c.x.last = found + 1;
      c.x.lastAt = w.state.time;
    }
    // Right before a cup the thumb may already point past it.
    return found >= 0 ? found : beside;
  }
  if (c.x.last && w.state.time - c.x.lastAt < REACH.keeps && cup(c, c.x.last - 1).act === "rest") return c.x.last - 1;
  return found >= 0 ? found : beside;
}

export function lift(w: World, c: Tray, i: number, tell: Tell): void {
  c.x.held = i + 1;
  c.x.since = c.x.last = 0;
  go(bit(c, i), "held");
  tell("take", bit(c, i).pos);
}
/** Out of his hands, beside him. */
export function lose(w: World, c: Tray, tell: Tell): void {
  const p = bit(c, c.x.held - 1);
  c.x.held = c.x.aim = 0;
  const to = at(p.pos);
  to[0] += 1;
  to[1] = 0;
  pushOut(w.ground, to, 0.6);
  drop(p, p.pos, to, "back", TIME.back * 0.7);
  tell("lost", to);
}
export function toss(w: World, c: Tray, tell: Tell): void {
  const u = active(w);
  const i = c.x.held - 1;
  const goal = c.x.aim - 1;
  const q = cup(c, goal);
  c.x.held = c.x.aim = 0;
  u.heading = headingOf(q.pos[0] - u.pos[0], q.pos[2] - u.pos[2]);
  setAct(u, "toss", 0.3);
  send(c, i, goal);
  tell("throw", bit(c, i).pos);
}
export function send(c: Tray, i: number, goal: number): void {
  const p = bit(c, i);
  p.goal = goal;
  drop(p, p.pos, cup(c, goal).pos, "fly", TIME.fly);
}
/** Of all that lie there the nearest one within `reach`, or -1. */
export function nearest(c: Tray, x: number, z: number, reach = Infinity): number {
  let best = reach;
  let found = -1;
  for (let i = 0; i < N; i++) {
    const p = bit(c, i);
    const d = hyp(p.pos[0] - x, p.pos[2] - z);
    if (p.act !== "lies" || d >= best) continue;
    best = d;
    found = i;
  }
  return found;
}
/** For the grab button: a crumb that lies near, or the one in his hands while a cup is meant. The id of the crumb. */
export function grabs(c: Tray, x: number, z: number, reach: number): number | null {
  if (c.x.held) return c.x.aim ? -1 - c.x.held : null;
  const i = nearest(c, x, z, reach);
  return i < 0 ? null : -2 - i;
}
export function pulls(w: World, c: Tray, id: number, tell: Tell): void {
  const i = -2 - id;
  if (c.x.held) {
    if (c.x.aim) toss(w, c, tell);
  } else if (bit(c, i).act === "lies") lift(w, c, i, tell);
}

/** One step of everything. `fits`: the right crumb is in, `wrong`: the cup has spat it out. */
export function stepCups(w: World, c: Tray, tell: Tell, fits: (i: number) => void, wrong: (i: number, goal: number) => void): void {
  const u = active(w);
  // He was played, and his arms are still up.
  if (c.x.who && c.x.who !== u.id) {
    const old = w.byId.get(c.x.who);
    if (old?.act === "carry" && old.carries === undefined) setAct(old, "idle");
    c.x.who = 0;
  }
  // Hit, or he has taken somebody else into his hands.
  if (c.x.held && (u.act === "squashed" || u.act === "turned" || u.carries !== undefined)) lose(w, c, tell);
  if (c.x.held) {
    c.x.since += STEP;
    c.x.aim = c.x.since > REACH.wait ? aimed(w, c, u) + 1 : 0;
    const p = bit(c, c.x.held - 1);
    const k = Math.min(1, STEP * 16);
    p.pos[0] += (u.pos[0] - p.pos[0]) * k + u.vel[0] * STEP * (1 - k);
    p.pos[1] += (u.pos[1] + HIGH - p.pos[1]) * k;
    p.pos[2] += (u.pos[2] - p.pos[2]) * k + u.vel[2] * STEP * (1 - k);
    p.heading = u.heading;
    // The arms go up when the finger is off the button: with both, he would begin to spin.
    if (!w.held.grab && (u.act === "idle" || u.act === "move")) setAct(u, "carry");
    c.x.who = u.id;
  } else {
    c.x.aim = 0;
    if (u.act === "carry" && u.carries === undefined) setAct(u, "idle");
    c.x.who = 0;
  }
  for (let i = 0; i < N; i++) {
    const p = bit(c, i);
    p.t += STEP;
    if (p.act === "out" || p.act === "back" || p.act === "fly") {
      const k = clamp(p.t / p.dur, 0, 1);
      const end = p.act === "fly" ? HOLE : 0;
      p.pos[0] = p.fx + (p.tx - p.fx) * k;
      p.pos[2] = p.fz + (p.tz - p.fz) * k;
      p.pos[1] = p.fy + (end - p.fy) * k + Math.sin(k * Math.PI) * (p.act === "fly" ? 1.7 : p.act === "out" ? 2.6 : 2);
      p.heading += (p.act === "fly" ? 0 : 7) * STEP;
      if (k < 1) continue;
      if (p.act !== "fly") {
        p.pos[1] = 0;
        p.heading = 0;
        go(p, "lies");
        tell("land", p.pos);
      } else if (p.goal === i) {
        go(p, "in");
        go(cup(c, i), "full");
        tell("fits", p.pos);
        fits(i);
      } else {
        const q = cup(c, p.goal);
        if (q.act === "full") {
          // Somebody else was quicker: it bounces off.
          drop(p, p.pos, [p.pos[0], 0, p.pos[2] + 3.4], "back", TIME.back);
          continue;
        }
        go(q, "chew", TIME.chew);
        go(p, "chew");
        tell("wrong", p.pos);
        wrong(i, p.goal);
      }
    }
  }
  for (let i = 0; i < N; i++) {
    const p = cup(c, i);
    p.t += STEP;
    if (p.act === "hop") {
      const k = clamp(p.t / p.dur, 0, 1);
      const e = k * k * (3 - 2 * k);
      p.pos[0] = p.fx + (p.tx - p.fx) * e;
      p.pos[2] = p.fz + (p.tz - p.fz) * e;
      p.pos[1] = Math.sin(k * Math.PI) * 1.9;
    }
    if (p.dur === 0 || p.t < p.dur) continue;
    p.pos[1] = 0;
    if (p.act === "chew") {
      go(p, "spit", TIME.spit);
      // Back to him who threw it, so nobody has to run far.
      const a = u.pos;
      const h = headingOf(a[0] - p.pos[0], a[2] - p.pos[2]);
      const far = clamp(flatDist(a, p.pos) - 1.6, 3.4, 7);
      const to: V3 = [p.pos[0] + dirX(h) * far, 0, p.pos[2] + dirZ(h) * far];
      pushOut(w.ground, to, 0.6);
      for (const q of c.parts.slice(0, N)) if (q.act === "chew" && q.goal === i) drop(q, [p.pos[0], HOLE, p.pos[2]], to, "back", TIME.back);
      tell("spit", p.pos);
    } else go(p, p.act === "down" ? "none" : "rest");
  }
}
/** Those that wait still change places, each to where another one stood. */
export function shuffle(c: Tray, rnd: () => number): boolean {
  const open = Array.from({ length: N }, (_, i) => cup(c, i)).filter((p) => p.act === "rest" || p.act === "up");
  if (open.length < 2) return false;
  const slots = open.map((p) => p.slot);
  const by = 1 + Math.floor(rnd() * (open.length - 1));
  open.forEach((p, i) => {
    p.fx = p.pos[0];
    p.fz = p.pos[2];
    p.slot = slots[(i + by) % slots.length];
    p.tx = CUPS[p.slot][0];
    p.tz = CUPS[p.slot][2];
    go(p, "hop", TIME.hop);
  });
  return true;
}
