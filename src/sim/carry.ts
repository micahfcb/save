import { HERO_H, STEP, type V3 } from "../contract.ts";
import { aimAt, flightHeight, type AimWorld } from "./aim.ts";
import { choosePartner } from "./caught.ts";
import { calm, makeDizzy } from "./crooks/state.ts";
import { callHaul } from "./haul.ts";
import { putInJail, worth } from "./jail.ts";
import { TAU, distToLine, headingOf, wrap, hyp } from "./math.ts";
import { CROOK_R, HERO, SPIN, TIMES, TOSS } from "./tuning.ts";
import { active, at, flatDist, isAwake, isLoose, partnerOf, say, setAct, units, type Body, type Flight, type World } from "./world.ts";

/** Lift, spin, let go, fly, and what a flying crook does to others. */

const posOf = (w: World, id: number): V3 => (id < 0 ? w.boss!.posOf(w, id) : w.byId.get(id)!.pos);

/** The nearest one who can be lifted, or null. */
export function graspable(w: World, u: Body): number | null {
  const reach = HERO.grabReach + 0.3 * Math.max(0, w.tune.ease);
  let best = reach;
  let found: number | null = null;
  for (const c of units(w)) {
    if (!isLoose(c)) continue;
    const d = hyp(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]);
    if (d < best) {
      best = d;
      found = c.id;
    }
  }
  if (found !== null || !w.boss || !w.state.boss) return found;
  const near = w.boss.grab(u.pos[0], u.pos[2], reach + 0.4, w);
  if (near !== null || w.state.boss.act !== "dizzy") return near;
  // A whole boss who lies there is large: he can be reached from where he seems to be near. But a crook who is closer comes first.
  const far = w.boss.grab(u.pos[0], u.pos[2], reach + 0.4 + HERO.bossReach, w);
  if (far === null) return null;
  const d = flatDist(w.boss.posOf(w, far), u.pos);
  return units(w).some((c) => (isAwake(c) || isLoose(c)) && flatDist(c.pos, u.pos) < d) ? null : far;
}

export function grab(w: World, u: Body, id: number): void {
  setAct(u, "grab", HERO.grabTime);
  if (id < 0 && w.boss!.pull?.(w, id)) {
    say(w, { type: "grab", unit: u.id, victim: id });
    return;
  }
  u.carries = id;
  if (id < 0) w.boss!.carried(w, id);
  else {
    const c = w.byId.get(id)!;
    calm(w, c);
    setAct(c, "carried");
    c.carriedBy = u.id;
  }
  w.wait.chosen = false;
  say(w, { type: "grab", unit: u.id, victim: id });
}

/** Holds the lifted one overhead. */
export function hold(w: World, u: Body): void {
  if (u.carries === undefined) return;
  const p = posOf(w, u.carries);
  const top = u.pos[1] + HERO_H + 0.15;
  const k = u.act === "grab" ? Math.min(1, u.t / u.dur) : 1;
  p[0] += (u.pos[0] - p[0]) * k;
  p[1] += (top - p[1]) * k;
  p[2] += (u.pos[2] - p[2]) * k;
  if (u.carries > 0) w.byId.get(u.carries)!.heading = u.heading;
  else w.boss!.turn(w, u.carries, u.heading);
}

/** Everything `aim.ts` needs to know about this moment. */
export function aimWorld(w: World): AimWorld {
  const p = partnerOf(w);
  shared.ground = w.ground;
  shared.throwHelp = w.tune.throwHelp;
  shared.partner = p && p.act !== "squashed" && p.carries === undefined ? p.pos : null;
  shared.hits = (x, z, dx, dz, max) => {
    let best = Infinity;
    for (const c of units(w)) {
      if (!isAwake(c)) continue;
      const along = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
      if (along < 0.8 || along > max || along > best) continue;
      if (Math.abs((c.pos[0] - x) * dz - (c.pos[2] - z) * dx) < CROOK_R + TOSS.r) best = along;
    }
    return best;
  };
  return shared;
}
const shared = { partner: null, throwHelp: 0 } as unknown as AimWorld;

export function startSpin(w: World, u: Body): void {
  setAct(u, "spin");
  w.spin.turned = 0;
  w.spin.grace = 0;
  w.aim.power = 0;
  w.aim.lock = null;
  w.aim.path.length = 0;
  w.aim.heading = u.heading;
  w.state.aim = w.aim;
}

/** One step of spinning. The turn slows down while the line is lit. */
export function stepSpin(w: World, u: Body): void {
  const a = w.aim;
  const before = a.lock;
  const lit = before !== null && w.spin.grace <= 0;
  const step = SPIN.rate * (lit ? SPIN.litRate : 1) * STEP;
  u.heading = wrap(u.heading + step);
  const turns = Math.floor(w.spin.turned / TAU);
  w.spin.turned += step;
  if (Math.floor(w.spin.turned / TAU) > turns) say(w, { type: "spinTurn", turns: turns + 1 });
  const power = Math.min(1, a.power + STEP / SPIN.gather);
  const world = aimWorld(w);
  aimAt(world, u.pos[0], u.pos[2], u.heading, power, a);
  if (a.lock !== null) w.spin.grace = 0;
  else if (before !== null) {
    // The good direction has just passed. The line stays there for a moment, for a finger that is a little late.
    if (w.spin.grace === 0) {
      w.spin.grace = SPIN.grace;
      kept.heading = wrap(u.heading - step);
    }
    w.spin.grace -= STEP;
    if (w.spin.grace > 0) {
      aimAt(world, u.pos[0], u.pos[2], kept.heading, power, a);
      a.heading = u.heading;
    } else w.spin.grace = 0;
  }
  if (a.lock !== before) say(w, { type: "lock", on: a.lock });
}
const kept = { heading: 0 };

/** Lets go: he flies along the line that is drawn now. */
export function toss(w: World, u: Body): void {
  const id = u.carries!;
  const a = w.aim;
  // The partner was hit in this very moment, so the line to him is gone.
  if (a.lock === "partner" && !aimWorld(w).partner) aimAt(aimWorld(w), u.pos[0], u.pos[2], u.heading, a.power, a);
  const path = a.path.length > 1 ? a.path.map(at) : [at(u.pos), at(u.pos)];
  let len = 0;
  for (let i = 1; i < path.length; i++) len += hyp(path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]);
  const route: Flight["route"] = a.lock ?? (a.power >= 1 ? "miss" : "weak");
  u.carries = undefined;
  setAct(u, "toss", 0.3);
  u.heading = headingOf(path[1][0] - path[0][0], path[1][2] - path[0][2]) || u.heading;
  if (id < 0) w.boss!.thrown(w, id);
  else {
    const c = w.byId.get(id)!;
    setAct(c, "flying");
    c.carriedBy = undefined;
  }
  w.flights.push({ id, thrower: u.id, path, len: Math.max(len, 0.5), gone: 0, corner: 1, route, riders: [] });
  if (route === "partner") {
    const p = partnerOf(w)!;
    p.mind.safe = Math.max(p.mind.safe, len / TOSS.speed + 0.3);
    p.mind.mark = id;
  }
  w.state.aim = null;
  if (a.lock !== null) say(w, { type: "lock", on: null });
  a.lock = null;
  say(w, { type: "toss", unit: u.id, victim: id, route });
  if (route !== "miss" && route !== "weak") callHaul(w, u, worth(w, route !== "jail"));
}

/** The hero was hit, so the crook falls out of his hands. */
export function drop(w: World, u: Body): void {
  if (u.carries === undefined) return;
  const id = u.carries;
  u.carries = undefined;
  if (u.id === w.state.active) w.state.aim = null;
  if (id > 0) w.byId.get(id)!.carriedBy = undefined;
  plop(w, id);
}

function plop(w: World, id: number): void {
  const p = posOf(w, id);
  p[1] = 0;
  if (id < 0) w.boss!.plopped(w, id);
  else setAct(w.byId.get(id)!, "plop", 0.5);
  w.state.score.streak = 0;
  say(w, { type: "plop", unit: id, pos: at(p) });
}

/** Everybody in the air. */
export function stepFlights(w: World): void {
  for (let i = w.flights.length - 1; i >= 0; i--) {
    const f = w.flights[i];
    const p = posOf(w, f.id);
    const x = p[0];
    const z = p[2];
    f.gone = Math.min(f.len, f.gone + TOSS.speed * STEP);
    place(w, f, f.gone, p);
    if (f.id > 0) w.byId.get(f.id)!.heading = wrap(w.byId.get(f.id)!.heading + 12 * STEP);
    const ended = f.gone >= f.len;
    const bonked = f.route === "weak" ? false : bowl(w, f, x, z, p[0], p[2]);
    f.riders.forEach((id, k) => {
      place(w, f, Math.max(0, f.gone - 0.9 * (k + 1)), w.byId.get(id)!.pos);
    });
    if (!ended && !bonked) continue;
    w.flights.splice(i, 1);
    if (f.route === "jail" || f.route === "bounce") {
      putInJail(w, f.id, f.route);
      for (const id of f.riders) putInJail(w, id, f.route);
    } else if (f.route === "partner") catchIt(w, f);
    else if (bonked && f.id > 0) {
      p[1] = 0;
      makeDizzy(w, w.byId.get(f.id)!);
    } else plop(w, f.id);
  }
}

/** Puts somebody on the line, `gone` metres from its start. Heights are for the eye only. */
function place(w: World, f: Flight, gone: number, p: V3): void {
  let left = gone;
  const last = f.path.length - 1;
  for (let i = 1; i <= last; i++) {
    const a = f.path[i - 1];
    const b = f.path[i];
    const l = hyp(b[0] - a[0], b[2] - a[2]);
    if (left > l && i < last) {
      left -= l;
      continue;
    }
    if (i > f.corner) {
      f.corner = i;
      say(w, { type: "bounce", pos: [a[0], 1.6, a[2]] });
    }
    const t = l > 0 ? Math.min(1, left / l) : 1;
    const end = i < last ? 1.6 : f.route === "partner" ? 1.8 : f.route === "miss" || f.route === "weak" ? 0 : 0.6;
    const start = i === 1 ? TOSS.from : 1.6;
    p[0] = a[0] + (b[0] - a[0]) * t;
    p[1] = flightHeight(start, end, l, t);
    p[2] = a[2] + (b[2] - a[2]) * t;
    return;
  }
}

/**
 * Two crooks who bonk both go dizzy. On the way to the jail nothing stops the thrown one:
 * he knocks awake crooks over and sweeps dizzy ones along, so a row can go to jail with one throw.
 */
function bowl(w: World, f: Flight, x: number, z: number, tx: number, tz: number): boolean {
  let hit = false;
  for (const c of units(w)) {
    if (c.id === f.id || f.riders.includes(c.id)) continue;
    const awake = isAwake(c);
    if (!awake && !isLoose(c)) continue;
    if (distToLine(c.pos[0], c.pos[2], x, z, tx, tz) > CROOK_R + TOSS.r) continue;
    if (awake) {
      if (f.route === "miss" && f.gone < 0.8) continue;
      makeDizzy(w, c);
      hit = true;
    } else if (f.route === "jail" || f.route === "bounce") {
      setAct(c, "flying");
      f.riders.push(c.id);
    }
  }
  return hit && f.route === "miss";
}

function catchIt(w: World, f: Flight): void {
  const p = [...w.byId.values()].find((u) => u.side === "hero" && u.mind.mark === f.id && u.carries === undefined && u.act !== "turned" && u.act !== "squashed");
  if (!p) {
    plop(w, f.id);
    return;
  }
  p.mind.mark = 0;
  p.carries = f.id;
  if (f.id > 0) {
    setAct(w.byId.get(f.id)!, "carried");
    w.byId.get(f.id)!.carriedBy = p.id;
  } else w.boss!.carried(w, f.id);
  startSlam(w, p);
  say(w, { type: "partnerCatch", unit: p.id, pos: at(p.pos) });
}

export function startSlam(w: World, p: Body): void {
  const d = w.ground.door;
  setAct(p, "catchAndSlam", Math.max(TIMES.slam, hyp(d.x + d.nx - p.pos[0], d.z + d.nz - p.pos[2]) / 14));
  p.mind.gx = p.pos[0];
  p.mind.gz = p.pos[2];
  p.mind.safe = p.dur + 0.5;
}
/** The partner with the crook in his hands: to the door, and in. */
export function stepSlam(w: World, u: Body): void {
  const d = w.ground.door;
  const k = Math.min(1, u.t / (u.dur * 0.75));
  const e = k * k * (3 - 2 * k);
  u.pos[0] = u.mind.gx + (d.x + d.nx * 1.2 - u.mind.gx) * e;
  u.pos[2] = u.mind.gz + (d.z + d.nz * 1.2 - u.mind.gz) * e;
  u.heading = headingOf(d.x - d.nx - u.pos[0], d.z - d.nz - u.pos[2]);
  hold(w, u);
  if (u.t < u.dur) return;
  const id = u.carries;
  u.carries = undefined;
  setAct(u, "cheer", 0.6);
  if (id !== undefined) {
    if (u.mind.team) putInJail(w, id, "partner");
    else putInJail(w, id, "jail", u.mind.b);
  }
  choosePartner(w);
}
/** Somebody is on his way to the door, or may be soon. */
export const doorWanted = (w: World) =>
  active(w).carries !== undefined || w.flights.some((f) => f.route !== "miss" && f.route !== "weak") || units(w).some((u) => u.act === "catchAndSlam");
