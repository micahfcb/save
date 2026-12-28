/**
 * World `firehouse`: the fire hose. A hero takes its end (grab button) and carries it to the hydrant that is awake. The water runs through the hose, the nozzle jumps up from the floor and into the hands
 * of the played hero, and then water comes for some seconds. The water finds its goal by itself, and it pushes the hero back. Used by the boss (bosses/blaze.ts) and by the waves (`hoseIdea`).
 *
 * PARTS (`boss.parts` or `idea.parts`), the same in both:
 *   0 end      none, lie (take it), held (over the hands of `x.who`), lock (on the hydrant `x.tap`)
 *   1 nozzle   none, lie, jump (`dur`: it dances and flies to the hero), held (water comes)
 *   2 to 4     the hydrants: sleep, awake, open
 *   5 knot     none, tied (in the hose, nothing yet), swell (the water waits behind it: KICK IT), pop 0.4. Its id is -7
 *
 * X
 *   who     the id of whoever has the end or the nozzle, 0 nobody
 *   tap     the hydrant that is awake
 *   fill    0 to 1: how far the water has come in the hose
 *   left    seconds of water that are left
 *   aim     heading of the water. len: how far it goes now. wets: id of what it hits, 0 nothing
 *   rest    seconds until a new end lies there
 *   easy    1 in a lesson: no knot or short hose
 *   short   reach of a short hose before it is connected, or 0. near: the hydrant it can reach. reroute: 1 once it pulls tight
 *
 * EVENTS { type: "boss", what }, in the waves too: lay (a new end lies there), hose (somebody has it), slip (it has fallen down), nope (a hydrant that sleeps), lock (it is on the hydrant), swell, unknot,
 * jump (the nozzle leaps up), water (the first water), dry (it is over)
 */
import { STEP, type V3 } from "../../contract.ts";
import { TAPS } from "../../worlds/firehouse.ts";
import { makeSpot, type Spot } from "../bosses/boss.ts";
import { cast, isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL, HERO } from "../tuning.ts";
import { active, at, isLoose, say, units, type Body, type World } from "../world.ts";

export type Part = { id: string; pos: V3; heading: number; act: string; t: number; dur: number };
export type Rig = { x: Record<string, number>; parts: Part[] };
export const HOSE = { /** So far behind the end the nozzle is dragged along. */ long: 6.5, fill: 0.9, jump: 0.95, again: 0.45, /** The water: how far, how wide. */ far: 9, wide: 0.75, lock: 2.3 };
export const END = -2;
export const KNOT = -7;
const FILL_SPEED = 1 / HOSE.fill;
/** The water pushes: at the first moment, always, and against whoever goes forward. Meters in a second. */
const PUSH = { first: 6.5, fades: 4, stand: 0.8, forward: 1.9 };
/** To the side the water turns so fast, and it looks for a goal so far aside. */
const TURN = 7;
const ASIDE = 1.25;

const part = (id: string, act: string, pos: V3): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
export const hoseParts = (): Part[] => [part("end", "none", [0, 0, 0]), part("nozzle", "none", [0, 0, 0]), ...TAPS.map((p, i) => part(`tap-${i}`, "sleep", p)), part("knot", "none", [0, 0, 0])];
export const hoseX = () => ({ who: 0, tap: 0, fill: 0, left: 0, aim: 0, len: 0, wets: 0, rest: 0, easy: 0, short: 0, near: 0, reroute: 0 });
export function setPart(p: Part, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 1 });
export const knotOf = (rig: Rig) => rig.parts[5];
export const isWet = (rig: Rig) => rig.parts[1].act === "held";
/** The end is on the hydrant and no water has come yet. */
export const fills = (rig: Rig) => rig.parts[0].act === "lock" && !isWet(rig);

/** Straight ahead for whoever looks at the screen: 0 there, more to the side. */
const aside = (w: World, x: number, z: number) => Math.abs(wrap(headingOf(x - active(w).pos[0], z - active(w).pos[2]) - w.camera));
/** The hydrants sleep, and there is no hose for some time. */
export function clearHose(rig: Rig, rest = 0): void {
  for (const p of rig.parts.slice(2, 5)) setPart(p, "sleep");
  setPart(rig.parts[0], "none");
  setPart(rig.parts[1], "none");
  setPart(knotOf(rig), "none");
  Object.assign(rig.x, { who: 0, fill: 0, left: 0, len: 0, wets: 0, rest, short: 0, reroute: 0 });
}
/** A hose lies there: its end a few steps before the player, and the hydrant that is awake where he looks anyway. Both have to be in his picture. */
export function layHose(w: World, rig: Rig, knot: boolean, short = false): void {
  const a = active(w).pos;
  let best = Infinity;
  const end: V3 = [0, 0, 5];
  for (const turn of [0, 0.35, -0.35, 0.8, -0.8, 1.4, -1.4, 2.2, -2.2, Math.PI]) {
    for (const far of [5, 6.5, 3.5]) {
      const h = w.camera + turn;
      const x = a[0] + dirX(h) * far;
      const z = a[2] + dirZ(h) * far;
      const cost = Math.abs(turn) * 3 + Math.abs(far - 5) * 0.4 + Math.max(0, hyp(x, z) - 10) * 2 + (w.state.boss ? Math.max(0, 4 - hyp(x - w.state.boss.pos[0], z - w.state.boss.pos[2])) : 0);
      if (cost >= best || !isFree(w.ground, x, z, 1)) continue;
      best = cost;
      end[0] = x;
      end[2] = z;
    }
  }
  clearHose(rig);
  const price = (p: V3) => aside(w, p[0], p[2]) * 5 + Math.abs(hyp(p[0] - end[0], p[2] - end[2]) - 6) + (hyp(p[0] - end[0], p[2] - end[2]) < 3 ? 6 : 0);
  rig.x.tap = [0, 1, 2].sort((i, j) => price(TAPS[i]) - price(TAPS[j]))[0];
  setPart(rig.parts[0], "lie");
  rig.parts[0].pos = at(end);
  const side = w.camera + Math.PI / 2;
  const nozzle: V3 = [end[0] + dirX(side) * 2.6, 0, end[2] + dirZ(side) * 2.6];
  pushOut(w.ground, nozzle, 0.5);
  if (short) {
    const distance = ([x, , z]: V3) => hyp(x - nozzle[0], z - nozzle[2]);
    const [near, , far] = [0, 1, 2].sort((i, j) => distance(TAPS[i]) - distance(TAPS[j]));
    const reach = Math.max(HOSE.long, distance(end) + 1.5, distance(TAPS[near]) + 0.7);
    const tap = distance(TAPS[rig.x.tap]) > reach + HOSE.lock ? rig.x.tap : far;
    if (distance(TAPS[tap]) > reach + HOSE.lock) Object.assign(rig.x, { short: reach, near, tap });
  }
  setPart(rig.parts[2 + rig.x.tap], "awake");
  setPart(rig.parts[1], "lie");
  rig.parts[1].pos = nozzle;
  rig.parts[1].heading = side;
  if (knot) setPart(knotOf(rig), "tied");
  tell(w, "lay", end);
}
/** Can the grab button take the end now? Somebody who lies there comes first. */
export function endAt(w: World, rig: Rig, x: number, z: number, reach: number): number | null {
  const e = rig.parts[0];
  if (e.act !== "lie" || hyp(e.pos[0] - x, e.pos[2] - z) > reach || units(w).some((c) => isLoose(c) && hyp(c.pos[0] - x, c.pos[2] - z) < reach)) return null;
  return END;
}
export function takeEnd(w: World, rig: Rig, who: number): boolean {
  if (rig.parts[0].act !== "lie") return false;
  rig.x.who = who;
  setPart(rig.parts[0], "held");
  tell(w, "hose", rig.parts[0].pos);
  return true;
}
/** A kick or a bomb has met the knot. */
export function hitKnot(w: World, rig: Rig): boolean {
  const k = knotOf(rig);
  if (k.act !== "swell") return false;
  setPart(k, "pop", 0.4);
  tell(w, "unknot", k.pos);
  return true;
}
const knotMark = makeSpot(KNOT);
export function knotSpot(rig: Rig): Spot | null {
  const k = knotOf(rig);
  if (k.act !== "swell") return null;
  knotMark.x = k.pos[0];
  knotMark.z = k.pos[2];
  knotMark.r = 0.8;
  return knotMark;
}
export const meetsKnot = (rig: Rig, x: number, z: number, tx: number, tz: number) => {
  const k = knotOf(rig);
  return k.act === "swell" && distToLine(k.pos[0], k.pos[2], x, z, tx, tz) < 0.8 + BALL.r;
};

/** Hands are free for the hose: not hit, not turned, and nobody carried. */
const canHold = (u: Body | undefined) => u !== undefined && u.act !== "squashed" && u.act !== "turned" && u.carries === undefined;
/** Before the hands of whoever has it. */
function toHands(p: V3, u: Body, heading: number, k: number): void {
  p[0] += (u.pos[0] + dirX(heading) * 0.75 - p[0]) * k;
  p[1] += (u.pos[1] + 0.95 - p[1]) * k;
  p[2] += (u.pos[2] + dirZ(heading) * 0.75 - p[2]) * k;
}
const fall = (p: V3) => (p[1] = Math.max(0, p[1] - 7 * STEP));

function carryEnd(w: World, rig: Rig, mate: boolean): void {
  const { x, parts } = rig;
  const [end, nozzle] = parts;
  const u = w.byId.get(x.who);
  if (!canHold(u) || (u!.id !== w.state.active && !mate)) {
    x.who = 0;
    setPart(end, "lie");
    tell(w, "slip", end.pos);
    return;
  }
  if (x.short && !x.easy) {
    // The short hose catches on its reel. The reachable hydrant wakes up.
    const dx = u!.pos[0] - nozzle.pos[0], dz = u!.pos[2] - nozzle.pos[2];
    const reach = x.short - 0.6, distance = hyp(dx, dz);
    if (distance > reach) {
      u!.pos[0] = nozzle.pos[0] + dx * reach / distance;
      u!.pos[2] = nozzle.pos[2] + dz * reach / distance;
      pushOut(w.ground, u!.pos, HERO.r);
      if (!x.reroute) {
        setPart(parts[2 + x.tap], "sleep");
        x.tap = x.near;
        x.reroute = 1;
        setPart(parts[2 + x.tap], "awake");
        tell(w, "short", end.pos);
      }
    }
  }
  toHands(end.pos, u!, u!.heading, Math.min(1, 0.15 + end.t * 4));
  end.heading = u!.heading;
  // A loose hose is dragged along by its coupling.
  const d = hyp(nozzle.pos[0] - end.pos[0], nozzle.pos[2] - end.pos[2]);
  if ((!x.short || x.easy) && d > HOSE.long) {
    nozzle.pos[0] += ((end.pos[0] - nozzle.pos[0]) * (d - HOSE.long)) / d;
    nozzle.pos[2] += ((end.pos[2] - nozzle.pos[2]) * (d - HOSE.long)) / d;
    nozzle.heading = headingOf(nozzle.pos[0] - end.pos[0], nozzle.pos[2] - end.pos[2]);
    pushOut(w.ground, nozzle.pos, 0.4);
  }
  for (let i = 0; i < TAPS.length; i++) {
    const p = TAPS[i];
    if (hyp(p[0] - u!.pos[0], p[2] - u!.pos[2]) > HOSE.lock) continue;
    const tap = parts[2 + i];
    if (i !== x.tap) {
      // It only shakes its head.
      if (tap.t > 1.4) {
        tap.t = 0;
        tell(w, "nope", p);
      }
      continue;
    }
    setPart(tap, "open");
    setPart(end, "lock");
    end.pos = [p[0], 0.8, p[2]];
    x.who = 0;
    x.fill = 0;
    if (x.easy) setPart(knotOf(rig), "none");
    tell(w, "lock", p);
    return;
  }
}
function runWater(w: World, rig: Rig, seconds: number): void {
  const { x, parts } = rig;
  const [end, nozzle] = parts;
  const knot = knotOf(rig);
  if (knot.act === "tied" && x.fill >= 0.5) {
    setPart(knot, "swell");
    tell(w, "swell", knot.pos);
  }
  if (knot.act === "swell") return;
  if (nozzle.act === "lie") {
    x.fill = Math.min(1, x.fill + FILL_SPEED * (x.easy ? 1.8 : 1) * STEP);
    if (x.fill < 1 || !canHold(active(w))) return;
    setPart(nozzle, "jump", x.left > 0 ? HOSE.again : HOSE.jump);
    if (x.left <= 0) x.left = seconds;
    tell(w, "jump", nozzle.pos);
    return;
  }
  // First it dances on the floor like a snake, then it flies into his hands.
  const u = active(w);
  const k = nozzle.t / nozzle.dur;
  const dance = nozzle.dur > HOSE.again ? clamp((0.55 - k) / 0.55, 0, 1) : 0;
  nozzle.heading += Math.cos(nozzle.t * 24) * dance * 14 * STEP;
  if (dance > 0) {
    nozzle.pos[1] = Math.abs(Math.sin(nozzle.t * 11)) * 1.5;
    return;
  }
  toHands(nozzle.pos, u, u.heading, Math.min(1, STEP / Math.max(STEP, nozzle.dur - nozzle.t)));
  nozzle.pos[1] += Math.sin(k * Math.PI) * 0.06;
  if (nozzle.t < nozzle.dur) return;
  setPart(nozzle, "held");
  x.who = u.id;
  x.aim = u.heading;
  x.len = 0;
  end.t = 0;
  tell(w, "water", nozzle.pos);
}
/** What the water could hit. */
export type Goal = { id: number; x: number; z: number; r: number };
/** The water comes: it turns to the best goal, and it pushes whoever holds it. */
function spray(w: World, rig: Rig, goals: readonly Goal[]): void {
  const { x, parts } = rig;
  const nozzle = parts[1];
  const u = active(w);
  x.left -= STEP;
  x.wets = 0;
  if (x.left <= 0) {
    clearHose(rig, 2.4);
    tell(w, "dry", u.pos);
    return;
  }
  // Somebody else is played now, or he was hit: the nozzle jumps again.
  if (x.who !== u.id || !canHold(u)) {
    setPart(nozzle, "lie");
    nozzle.pos[1] = 0;
    x.len = 0;
    x.who = 0;
    return;
  }
  let goal: Goal | null = null;
  let best = Infinity;
  for (const g of goals) {
    const dx = g.x - u.pos[0];
    const dz = g.z - u.pos[2];
    const d = hyp(dx, dz);
    const off = Math.abs(wrap(headingOf(dx, dz) - u.heading));
    if (d > HOSE.far + g.r + 1.5 || (off > ASIDE && d > 2.5) || d + off * 5 >= best) continue;
    best = d + off * 5;
    goal = g;
  }
  x.aim = turnTo(x.aim, goal ? headingOf(goal.x - u.pos[0], goal.z - u.pos[2]) : u.heading, TURN * STEP);
  toHands(nozzle.pos, u, x.aim, 0.6);
  nozzle.heading = x.aim;
  const dx = dirX(x.aim);
  const dz = dirZ(x.aim);
  let far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, HOSE.far, 0.2, "ball");
  if (goal) {
    const d = hyp(goal.x - u.pos[0], goal.z - u.pos[2]);
    if (d <= far + goal.r && distToLine(goal.x, goal.z, u.pos[0], u.pos[2], u.pos[0] + dx * far, u.pos[2] + dz * far) < goal.r + HOSE.wide && x.len >= d - goal.r - 0.6) {
      far = Math.max(1, d - goal.r * 0.5);
      x.wets = goal.id;
    }
  }
  x.len += clamp(far - x.len, -40 * STEP, 24 * STEP);
  // It pushes. Forward is hard work, and standing still he slides back a little.
  const ahead = clamp((u.mind.vx * dx + u.mind.vz * dz) / HERO.speed, 0, 1);
  const push = (PUSH.first * Math.exp(-nozzle.t * PUSH.fades) + PUSH.stand + PUSH.forward * ahead) * STEP;
  u.pos[0] -= dx * push;
  u.pos[2] -= dz * push;
  pushOut(w.ground, u.pos, HERO.r);
}
/** One step of the hose. `mate`: the partner may carry the end now. */
export function stepHose(w: World, rig: Rig, seconds: number, goals: readonly Goal[], mate = false): void {
  const { parts } = rig;
  const [end, nozzle] = parts;
  const knot = knotOf(rig);
  for (const p of parts) p.t += STEP;
  if (end.act === "held") carryEnd(w, rig, mate);
  else if (end.act === "lie") fall(end.pos);
  else if (end.act === "lock") {
    if (nozzle.act === "held") spray(w, rig, goals);
    else runWater(w, rig, seconds);
  }
  if (nozzle.act === "lie") fall(nozzle.pos);
  if (knot.act === "pop" && knot.t >= knot.dur) setPart(knot, "none");
  else if (knot.act !== "none" && knot.act !== "swell") {
    knot.pos[0] = (end.pos[0] + nozzle.pos[0]) / 2;
    knot.pos[2] = (end.pos[2] + nozzle.pos[2]) / 2;
  }
}
/** What to do with the hose now. null: the water runs, or it is on its way. */
export function hoseHint(rig: Rig): { hint: string; at: V3; first?: true } | null {
  const { x, parts } = rig;
  if (parts[0].act === "lie") return { hint: "hose", at: parts[0].pos };
  if (parts[0].act === "held") return { hint: x.reroute ? "nearTap" : "tap", at: TAPS[x.tap], first: true };
  if (knotOf(rig).act === "swell") return { hint: "knot", at: knotOf(rig).pos, first: true };
  return null;
}
