/**
 * World `printlab`: the spools of plastic. A printer prints with the colour on its pin. A hero takes a spool from a stand and carries it to the printer. Another colour than its own makes
 * a noodle mess, its own colour makes it print well. Used by the boss (bosses/printer.ts) and by the waves (`spoolIdea`, two small printers on their desks).
 *
 * PARTS (`boss.parts` or `idea.parts`), the same in both: 0 to 2 the spools, 3 and 4 the desks.
 *   Spool acts:
 *     none       there is none on this stand now
 *     stand      it waits on its stand
 *     held       over the head of the hero `x.who`
 *     lie        it has fallen down. After LIE seconds: home, it hops back to its stand (`dur`)
 *     load       it flies onto the pin of the printer (`dur`)
 *   Desk acts: idle, load, noodle (it spits noodles, everybody near is dizzy), duck (its own colour: a fine rubber duck)
 *
 * X
 *   color      the colour that the printer has now: 0 blue, 1 yellow, 2 pink
 *   c0 c1 c2   the colours of the spools
 *   held, who  1 to 3: which spool is carried, and the id of whom. 0 nobody
 *   fits       1 when the spool that was loaded last had the same colour as the printer
 *
 * EVENTS { type: "boss", what }, in the waves too: spool (somebody has taken one), deal (new ones on the stands), slip (it has fallen down), load, noodles, duck
 */
import { HERO_H, STEP, type V3 } from "../contract.ts";
import { DESKS, STANDS } from "../worlds/printlab.ts";
import { makeSpot, type Spot } from "./bosses/boss.ts";
import { makeDizzy } from "./crooks/state.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { hyp } from "./math.ts";
import { active, at, isAwake, isLoose, say, units, type World } from "./world.ts";

export const SPOOL = { lie: 5, home: 0.6, load: 0.55, high: 0.55 };
export type Part = { id: string; pos: V3; heading: number; act: string; t: number; dur: number };
export type Rig = { x: Record<string, number>; parts: Part[] };
/** The id for `grab` of a spool. */
export const spoolId = (i: number) => -2 - i;

const part = (id: string, pos: V3, act: string): Part => ({ id, pos: [pos[0], id.startsWith("spool") ? SPOOL.high : 0, pos[2]], heading: 0, act, t: 0, dur: 0 });
export const spoolParts = (): Part[] => [...STANDS.map((p, i) => part(`spool-${i}`, p, "none")), ...DESKS.map((p, i) => part(`desk-${i}`, p, "idle"))];
export const spoolX = () => ({ color: 2, c0: 0, c1: 0, c2: 0, held: 0, who: 0, fits: 0 });

export function setPart(p: Part, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 1 });
export const colorOf = (rig: Rig, i: number) => rig.x[`c${i}`];
/** Would this spool make a mess? */
export const isOdd = (rig: Rig, i: number) => colorOf(rig, i) !== rig.x.color;
const ON = new Set(["stand", "lie", "home"]);
/** Which spool is the one to take, or -1. */
export const oddOne = (rig: Rig) => [0, 1, 2].findIndex((i) => rig.parts[i].act !== "none" && rig.parts[i].act !== "load" && isOdd(rig, i));

/** The printer gets its next colour. Nobody can take a spool until `deal`. */
export function nextColor(rig: Rig): void {
  rig.x.color = (rig.x.color + 1) % 3;
  clearSpools(rig);
}
/** `many` spools come: one of another colour than the printer has, and the rest like his. */
export function deal(w: World, rig: Rig, many: number): void {
  const { x } = rig;
  x.held = x.who = 0;
  const other = (x.color + (w.rnd() < 0.5 ? 1 : 2)) % 3;
  const odd = Math.floor(w.rnd() * many);
  for (let i = 0; i < 3; i++) {
    x[`c${i}`] = i === odd ? other : x.color;
    const p = rig.parts[i];
    p.pos = [STANDS[i][0], SPOOL.high, STANDS[i][2]];
    setPart(p, i < many ? "stand" : "none");
  }
  tell(w, "deal", STANDS[odd]);
}
/** Nobody can take one now. */
export function clearSpools(rig: Rig): void {
  for (let i = 0; i < 3; i++) if (rig.parts[i].act !== "load") setPart(rig.parts[i], "none");
  rig.x.held = rig.x.who = 0;
}

/** What the grab button would take. Whoever has the right one in his hands does not swap it by mistake for another one. */
export function spoolAt(w: World, rig: Rig, x: number, z: number, reach: number): number | null {
  if (rig.x.held && isOdd(rig, rig.x.held - 1)) return null;
  // Somebody who lies there always comes first.
  if (units(w).some((c) => isLoose(c) && hyp(c.pos[0] - x, c.pos[2] - z) < reach)) return null;
  let best = reach;
  let id: number | null = null;
  for (let i = 0; i < 3; i++) {
    const p = rig.parts[i];
    const d = hyp(p.pos[0] - x, p.pos[2] - z);
    if (!ON.has(p.act) || d >= best) continue;
    best = d;
    id = spoolId(i);
  }
  return id;
}
export function takeSpool(w: World, rig: Rig, i: number, who: number): boolean {
  if (!ON.has(rig.parts[i]?.act)) return false;
  if (rig.x.held) goHome(rig, rig.x.held - 1);
  rig.x.held = i + 1;
  rig.x.who = who;
  setPart(rig.parts[i], "held");
  tell(w, "spool", rig.parts[i].pos);
  return true;
}
function goHome(rig: Rig, i: number): void {
  const p = rig.parts[i];
  setPart(p, "home", SPOOL.home);
  p.heading = 0;
}
/** It flies onto the pin of this printer. */
export function loadSpool(w: World, rig: Rig): void {
  const i = rig.x.held - 1;
  rig.x.fits = isOdd(rig, i) ? 0 : 1;
  rig.x.held = rig.x.who = 0;
  setPart(rig.parts[i], "load", SPOOL.load);
  tell(w, "load", rig.parts[i].pos);
}

const toward = (p: V3, x: number, y: number, z: number, k: number) => {
  p[0] += (x - p[0]) * k;
  p[1] += (y - p[1]) * k;
  p[2] += (z - p[2]) * k;
};
/** One step. `pin`: where a loaded spool flies to. True when it has arrived there. */
export function stepSpools(w: World, rig: Rig, pin: V3): boolean {
  let arrived = false;
  for (const p of rig.parts) p.t += STEP;
  for (let i = 0; i < 3; i++) {
    const p = rig.parts[i];
    if (p.act === "held") {
      const u = w.byId.get(rig.x.who);
      // He was hit, or he needs his hands for a crook, or somebody else is played now. Only in a lesson the partner carries one.
      if (!u || u.act === "squashed" || u.act === "turned" || u.carries !== undefined || (u.id !== w.state.active && !rig.x.demo && !rig.x.teach)) {
        rig.x.held = rig.x.who = 0;
        setPart(p, "lie");
        tell(w, "slip", p.pos);
        continue;
      }
      toward(p.pos, u.pos[0], u.pos[1] + HERO_H + SPOOL.high, u.pos[2], Math.min(1, 0.12 + p.t * 3));
    } else if (p.act === "lie") {
      p.pos[1] = Math.max(SPOOL.high * 0.6, p.pos[1] - (3 + p.t * 20) * STEP);
      if (p.t >= SPOOL.lie) goHome(rig, i);
    } else if (p.act === "home") {
      const k = Math.min(1, STEP / Math.max(STEP, p.dur - p.t));
      toward(p.pos, STANDS[i][0], SPOOL.high, STANDS[i][2], k);
      if (p.t >= p.dur) setPart(p, "stand");
    } else if (p.act === "load") {
      toward(p.pos, pin[0], pin[1], pin[2], Math.min(1, STEP / Math.max(STEP, p.dur - p.t)));
      if (p.t < p.dur) continue;
      setPart(p, "none");
      arrived = true;
    }
  }
  return arrived;
}

/** In the waves: a small printer with the wrong colour spits noodles, and everybody near it is tied up. */
const DESK = { near: 2.7, r: 10.5, most: 4, load: 0.6, noodle: 1.6, duck: 1.8, pin: 2.5, spit: 0.45 };
const rigOf = (w: World) => w.state.idea as Rig;
const none: Spot[] = [];
const pin: V3 = [0, 0, 0];
const busy = (p: Part) => p.act !== "idle";
/** It has thrown its noodles: the nearest crooks go down. `heading` keeps how many. */
function spit(w: World, desk: Part): void {
  const near = units(w)
    .filter((c) => isAwake(c) && hyp(c.pos[0] - desk.pos[0], c.pos[2] - desk.pos[2]) < DESK.r)
    .sort((a, b) => hyp(a.pos[0] - desk.pos[0], a.pos[2] - desk.pos[2]) - hyp(b.pos[0] - desk.pos[0], b.pos[2] - desk.pos[2]))
    .slice(0, DESK.most);
  for (const c of near) makeDizzy(w, c);
  if (near.length) rigOf(w).x.done++;
}
export const spoolIdea: WaveIdea = {
  start(w) {
    const old = w.state.idea?.x;
    w.state.idea = { x: { ...spoolX(), color: old?.color ?? 2, done: old?.done ?? 0, at: 0, spat: 0 }, parts: spoolParts() };
    nextColor(rigOf(w));
    deal(w, rigOf(w), 2);
  },
  step(w) {
    const rig = rigOf(w);
    const { x } = rig;
    const desk = rig.parts[3 + x.at];
    pin[0] = desk.pos[0];
    pin[1] = DESK.pin;
    pin[2] = desk.pos[2];
    if (stepSpools(w, rig, pin)) {
      setPart(desk, x.fits ? "duck" : "noodle", x.fits ? DESK.duck : DESK.noodle);
      tell(w, x.fits ? "duck" : "noodles", desk.pos);
      x.spat = 0;
    }
    if (x.held) {
      const u = w.byId.get(x.who)!;
      for (const i of [0, 1]) {
        const d = rig.parts[3 + i];
        if (busy(d) || hyp(u.pos[0] - d.pos[0], u.pos[2] - d.pos[2]) > DESK.near) continue;
        x.at = i;
        setPart(d, "load");
        loadSpool(w, rig);
        break;
      }
    }
    if (desk.act === "noodle" && !x.spat && desk.t >= DESK.spit) {
      x.spat = 1;
      spit(w, desk);
    }
    if ((desk.act === "noodle" || desk.act === "duck") && desk.t >= desk.dur) {
      setPart(desk, "idle");
      nextColor(rig);
      deal(w, rig, 2);
    }
  },
  spots: () => none,
  grab: (x, z, reach, w) => spoolAt(w, rigOf(w), x, z, reach),
  posOf: (w, id) => rigOf(w).parts[-2 - id].pos,
  pull: (w, id) => takeSpool(w, rigOf(w), -2 - id, w.state.active),
  hint(w) {
    const rig = rigOf(w);
    const { x } = rig;
    if (x.done >= 2) return null;
    const a = active(w).pos;
    if (x.held && isOdd(rig, x.held - 1)) {
      const d = [0, 1].map((i) => hyp(DESKS[i][0] - a[0], DESKS[i][2] - a[2]));
      return { hint: `desk-${nameOf(rig, x.held - 1)}`, at: DESKS[d[0] <= d[1] ? 0 : 1], first: true };
    }
    const i = oddOne(rig);
    // In the first wave at once, so the wave has something new to try.
    return i < 0 ? null : { hint: nameOf(rig, i), at: rig.parts[i].pos };
  },
};
/** The signs show the right colour: its name is in the name of the hint. */
export const nameOf = (rig: Rig, i: number) => (["blue", "yellow", "pink"] as const)[colorOf(rig, i)];
