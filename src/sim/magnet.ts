/**
 * World `building`: the big magnet on the crane. It hangs over the sand, and its shadow shows where. Each of the two pedals drops it: a kick, a bomb, or whoever stands on it while the magnet trembles over somebody. Used by the boss (bosses/digger.ts) and by the waves (`magnetIdea`).
 *
 * PARTS (`boss.parts` or `idea.parts`), so that picture and sound read the same in both: 0 the magnet, 1 and 2 the pedals, and at the boss 3 his wooden hat.
 *   Magnet, `pos` with its height, acts:
 *     swing      on its way: it stands still, or it goes round in a circle
 *     feel       iron is under it. It trembles and stays over it, and now a pedal is worth it. `dur` = how long
 *     drop 0.38  it falls
 *     hold       somebody hangs from it (only the boss)
 *     clang 1.1  it lies on the ground
 *     up 0.9     it goes up again, and the pedals wait for it
 *   Pedal: "up", or "down" as long as the magnet is not back at its place.
 *
 * X: turn (where on its circle), rest (seconds until it feels again), wide and pace (of the circle)
 *
 * EVENTS { type: "boss", what }, in the waves too: feel, press, drop, clang (nobody under it), clamp (it has somebody)
 */
import { STEP, type V3 } from "../contract.ts";
import { MIDDLE, PEDALS } from "../worlds/building.ts";
import { makeDizzy } from "./crooks/state.ts";
import { distToLine, hyp } from "./math.ts";
import { BALL } from "./tuning.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { active, at, isAwake, say, units, type Body, type World } from "./world.ts";
import { makeSpot, type Spot } from "./bosses/boss.ts";

/** r: so near the iron has to be. A little more than the ring on the sand, so nobody has to aim. */
export const MAGNET = { high: 4.4, r: 2.7, feel: 3, rest: 1.6, drop: 0.38, clang: 1.1, up: 0.9, catch: 3, follow: 9, pedal: 1.1, /** So long it trembles before a pedal feels the feet of the hero on it. */ feet: 0.35 };
/** A pedal that would do nothing now is meant only from close by. Someone who wants to try it can. */
const NEAR = 5;

export type Part = { id: string; pos: V3; heading: number; act: string; t: number; dur: number };
export type Rig = { x: Record<string, number>; parts: Part[] };

const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
export const magnetParts = (): Part[] => [part("magnet", [MIDDLE[0], MAGNET.high, MIDDLE[2]], "swing"), ...PEDALS.map((p, i) => part(`pedal-${i}`, p, "up"))];
export const magnetX = () => ({ turn: 0, rest: 0, wide: 0, pace: 0 });

export function setPart(p: Part, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 1 });
/** A pedal does something now. */
export const ready = (m: Part) => m.act === "swing" || m.act === "feel";

/** One step. `iron`: who is under it, or next to it. `feels`: how long it stays over him. `top`: how high he is, it stops there. It says in the step of the landing what it has met. */
export function stepMagnet(w: World, rig: Rig, iron: V3 | null, feels = MAGNET.feel, top = 0): "clamp" | "clang" | null {
  const m = rig.parts[0];
  const { x } = rig;
  for (const p of rig.parts) p.t += STEP;
  x.rest = Math.max(0, x.rest - STEP);
  x.turn += x.pace * STEP;
  const homeX = MIDDLE[0] + Math.sin(x.turn) * x.wide;
  const homeZ = MIDDLE[2] - Math.cos(x.turn) * x.wide;
  const over = (tx: number, tz: number, speed: number) => {
    const dx = tx - m.pos[0];
    const dz = tz - m.pos[2];
    const step = Math.min(1, (speed * STEP) / (hyp(dx, dz) || 1));
    m.pos[0] += dx * step;
    m.pos[2] += dz * step;
  };
  if (m.act === "swing") {
    over(homeX, homeZ, Math.max(5, x.wide * x.pace * 1.5));
    if (iron && x.rest <= 0 && hyp(iron[0] - m.pos[0], iron[2] - m.pos[2]) < MAGNET.r) {
      setPart(m, "feel", feels);
      tell(w, "feel", iron);
    }
  } else if (m.act === "feel") {
    if (iron) over(iron[0], iron[2], MAGNET.follow);
    // It looks like a button in the floor, so standing on it is enough. Without iron under the magnet it does nothing: nobody has to be afraid to walk there.
    const a = active(w).pos;
    const under = iron && m.t >= MAGNET.feet && w.state.phase !== "bossIntro" ? pedalNear(rig, a[0], a[2], 0) : 0;
    if (under) {
      press(w, rig, under);
      return null;
    }
    if (m.t >= m.dur || !iron) {
      x.rest = MAGNET.rest;
      setPart(m, "swing");
    }
  } else if (m.act === "drop") {
    const near = iron && hyp(iron[0] - m.pos[0], iron[2] - m.pos[2]) < MAGNET.catch;
    if (iron && near) over(iron[0], iron[2], MAGNET.follow);
    const low = near ? top : 0;
    m.pos[1] = low + (MAGNET.high - low) * (1 - Math.min(1, m.t / m.dur) ** 2);
    if (m.t < m.dur) return null;
    setPart(m, "clang", MAGNET.clang);
    tell(w, near ? "clamp" : "clang", m.pos);
    return near ? "clamp" : "clang";
  } else if (m.act === "clang") {
    if (m.t >= m.dur) setPart(m, "up", MAGNET.up);
  } else if (m.act === "up") {
    m.pos[1] = Math.min(MAGNET.high, m.pos[1] + (MAGNET.high / MAGNET.up) * STEP);
    if (m.pos[1] >= MAGNET.high) {
      setPart(m, "swing");
      x.rest = 0.3;
      for (const p of rig.parts) if (p.act === "down") setPart(p, "up");
    }
  }
  return null;
}

/** Somebody has pressed a pedal (1 or 2). */
export function press(w: World, rig: Rig, i: number): boolean {
  const m = rig.parts[0];
  if (!ready(m)) return false;
  setPart(m, "drop", MAGNET.drop);
  for (const k of [1, 2]) setPart(rig.parts[k], "down");
  tell(w, "press", rig.parts[i].pos);
  return true;
}

const spot = [makeSpot(-3), makeSpot(-4)];
/** The pedals that an attack can mean now. The mark is on them while it is worth it. */
export function pedalSpots(w: World, rig: Rig, into: Spot[]): void {
  const m = rig.parts[0];
  if (!ready(m)) return;
  const a = active(w).pos;
  spot.forEach((s, i) => {
    const p = rig.parts[i + 1];
    if (m.act !== "feel" && hyp(p.pos[0] - a[0], p.pos[2] - a[2]) > NEAR) return;
    s.x = p.pos[0];
    s.z = p.pos[2];
    s.r = MAGNET.pedal;
    s.sure = m.act === "feel";
    into.push(s);
  });
}
/** Which pedal a ball meets on this way, or 0. */
export function pedalOn(rig: Rig, x: number, z: number, tx: number, tz: number): number {
  for (const i of [1, 2]) if (distToLine(rig.parts[i].pos[0], rig.parts[i].pos[2], x, z, tx, tz) < MAGNET.pedal + BALL.r) return i;
  return 0;
}
export const pedalNear = (rig: Rig, x: number, z: number, r: number): number => [1, 2].find((i) => hyp(rig.parts[i].pos[0] - x, rig.parts[i].pos[2] - z) < r + MAGNET.pedal) ?? 0;
/** The pedal that is nearest to the played hero. */
export function nearestPedal(w: World, rig: Rig): V3 {
  const a = active(w).pos;
  const d = (i: number) => hyp(rig.parts[i].pos[0] - a[0], rig.parts[i].pos[2] - a[2]);
  return rig.parts[d(1) <= d(2) ? 1 : 2].pos;
}

/** In the waves the bad guys have iron in their belts: whoever is under the magnet when it comes down lies dizzy round it. */
const WAVE = { wide: 4, pace: 0.42, r: 3.4, feel: 2.4 };
const list: Spot[] = [];
const rigOf = (w: World) => w.state.idea as Rig;
function under(w: World, m: Part): Body | undefined {
  let best: Body | undefined;
  let near = MAGNET.r;
  for (const c of units(w)) {
    if (!isAwake(c)) continue;
    const d = hyp(c.pos[0] - m.pos[0], c.pos[2] - m.pos[2]);
    if (d >= near) continue;
    near = d;
    best = c;
  }
  return best;
}
export const magnetIdea: WaveIdea = {
  start(w) {
    w.state.idea = { x: { ...magnetX(), wide: WAVE.wide, pace: WAVE.pace, done: w.state.idea?.x.done ?? 0 }, parts: magnetParts() };
  },
  step(w) {
    const rig = rigOf(w);
    const m = rig.parts[0];
    const landed = stepMagnet(w, rig, under(w, m)?.pos ?? null, WAVE.feel);
    if (!landed) return;
    let caught = 0;
    for (const c of units(w)) {
      if (!isAwake(c) || hyp(c.pos[0] - m.pos[0], c.pos[2] - m.pos[2]) > WAVE.r) continue;
      makeDizzy(w, c);
      caught++;
    }
    if (caught) rig.x.done++;
  },
  spots(w) {
    list.length = 0;
    pedalSpots(w, rigOf(w), list);
    return list;
  },
  ball(w, x, z, tx, tz) {
    const i = pedalOn(rigOf(w), x, z, tx, tz);
    return i && press(w, rigOf(w), i) ? "hit" : null;
  },
  bomb(w, x, z, r) {
    const i = pedalNear(rigOf(w), x, z, r);
    return i > 0 && press(w, rigOf(w), i);
  },
  hint(w) {
    const rig = rigOf(w);
    return rig.x.done < 1 && rig.parts[0].act === "feel" ? { hint: "trap", at: nearestPedal(w, rig), first: true } : null;
  },
};
