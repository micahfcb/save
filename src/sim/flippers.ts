import { STEP, type Boss, type V3 } from "../contract.ts";
import { BALL_R, BUMPERS, FEEDS, FLIPPERS, ICONS, PAD_R, PADS, POCKETS, RETURN_LANES, ROUTES } from "../worlds/pinball.ts";
import { headingOf, hyp } from "./math.ts";
import { at, flatDist, say, type World } from "./world.ts";

export type PinPart = NonNullable<Boss["parts"]>[number] & {
  route: number; roll: number; segment: number; length: number; path: readonly V3[];
};
export type PinTable = { parts: PinPart[]; x: Record<string, number> };
export const POCKET = 3, BANK = 6, FIRST = 8;
export const ORDERS: readonly (readonly number[])[] = [[0], [1, 0], [2, 1]];
const ROLL = { return: 7.5, feed: 8.7, shot: 13.25, rim: 8.7, sink: 0.51, flip: 0.27 };

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}
function mark(p: PinPart, act: string): void { if (p.act !== act) go(p, act); }

export function pinTable(order: readonly number[], pads = 2): PinTable {
  const part = (id: string, pos: V3, act: string): PinPart => ({
    id, pos: at(pos), heading: 0, act, t: 0, dur: 0, route: -1, roll: 0, segment: 0, length: 0, path: [],
  });
  return {
    parts: [
      ...ICONS.map((icon, i) => part(`pad-${icon}`, PADS[i], i >= pads ? "hidden" : i === order[0] ? "ready" : "idle")),
      ...ICONS.map((icon, i) => part(`pocket-${icon}`, POCKETS[i], i === order[0] ? "lit" : "sleep")),
      part("bumper-bolt", BUMPERS[0], "idle"), part("bumper-crescent", BUMPERS[1], "idle"),
      part("ball-main", RETURN_LANES[0], "hidden"), part("ball-extra", RETURN_LANES[1], "hidden"),
    ],
    x: { lit: order[0], count: order.length, earned: 0, sunk: 0, arm: -1, shot: -1, extra: 0, roll: 0, deliberate: 0, settle: 0 },
  };
}

export function pinEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function onPad(g: PinTable, pos: V3, radius = PAD_R): number {
  return PADS.findIndex((p, i) => g.parts[i].act !== "hidden" && flatDist(p, pos) < radius);
}

function send(p: PinPart, act: string, path: readonly V3[], speed: number): void {
  p.length = 0;
  for (let i = 1; i < path.length; i++) p.length += flatDist(path[i - 1], path[i]);
  p.path = path;
  p.segment = 0;
  p.pos = at(path[0]);
  go(p, act, Math.max(0.08, p.length / speed));
}

function runPath(p: PinPart): boolean {
  let d = p.length * Math.min(1, p.t / p.dur);
  const path = p.path;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], l = flatDist(a, b);
    if (d > l && i < path.length - 1) { d -= l; continue; }
    const k = l > 0.001 ? Math.min(1, d / l) : 1;
    const nx = a[0] + (b[0] - a[0]) * k, nz = a[2] + (b[2] - a[2]) * k;
    p.roll += hyp(nx - p.pos[0], nz - p.pos[2]) / BALL_R;
    p.pos = [nx, a[1] + (b[1] - a[1]) * k, nz];
    if (l > 0.001) p.heading = headingOf(b[0] - a[0], b[2] - a[2]);
    p.segment = i - 1;
    break;
  }
  return p.t >= p.dur;
}

export function releaseBall(w: World, g: PinTable, i: number, fresh = false, quiet = false): void {
  const p = g.parts[FIRST + i], rail = RETURN_LANES[i], desk = FEEDS[i];
  const edge: V3 = [rail[0], BALL_R, desk[2] - 1.8];
  const path: readonly V3[] = fresh ? [rail, edge, desk] : [at(p.pos), [rail[0], BALL_R, p.pos[2] + 1.05], edge, desk];
  p.route = -1;
  send(p, "return", path, ROLL.return);
  if (!quiet) pinEvent(w, "return", p.pos);
}

export function armPad(w: World, g: PinTable, i: number): void {
  if (i !== g.x.arm) {
    if (i >= 0) pinEvent(w, "arm", PADS[i]);
    g.x.settle = 0;
  }
  g.x.arm = i;
}

function flip(w: World, g: PinTable, p: PinPart): void {
  const i = p.route;
  go(g.parts[i], "flip", ROLL.flip);
  send(p, "shot", ROUTES[i], ROLL.shot);
  pinEvent(w, "flip", FLIPPERS[i]);
}

function canFlip(g: PinTable, i: number): boolean {
  return g.parts[i].act !== "flip" && (!g.x.deliberate || (g.x.arm === i && g.x.settle >= 1));
}

function ball(w: World, g: PinTable, i: number, order: readonly number[]): void {
  const p = g.parts[FIRST + i];
  if (p.act === "return") {
    if (runPath(p)) go(p, "ready");
    return;
  }
  if (p.act === "ready") {
    const arm = g.x.arm;
    if (arm < 0 || g.x.lit < 0) return;
    const busy = g.parts[FIRST + (1 - i)];
    if (busy.act === "feed" && busy.route === arm) return;
    p.route = arm;
    if (flatDist(p.pos, FLIPPERS[arm]) < 0.24 && canFlip(g, arm)) flip(w, g, p);
    else send(p, "feed", [at(p.pos), FLIPPERS[arm]], ROLL.feed);
    return;
  }
  if (p.act === "feed") {
    if (!runPath(p)) return;
    if (g.x.deliberate && g.x.arm !== p.route) {
      p.route = -1;
      send(p, "return", [at(p.pos), FEEDS[i]], ROLL.feed);
    } else if (canFlip(g, p.route)) flip(w, g, p);
    return;
  }
  if (p.act === "shot") {
    const last = p.segment, done = runPath(p), target = p.route;
    if (target > 0 && last === 0 && p.segment === 1) {
      go(g.parts[BANK + target - 1], "hit", 0.35);
      pinEvent(w, "bank", p.pos);
    }
    if (!done) return;
    if (target === g.x.lit) {
      go(p, "sink", ROLL.sink);
      go(g.parts[POCKET + target], "sink", ROLL.sink);
      g.x.earned++;
      g.x.sunk |= 1 << target;
      g.x.lit = order[g.x.earned] ?? -1;
      pinEvent(w, "sink", POCKETS[target]);
      if (g.x.lit >= 0) pinEvent(w, "light", POCKETS[g.x.lit]);
      return;
    }
    const [x, , z] = p.pos;
    send(p, "rim", [at(p.pos), [x * 0.73, BALL_R, z + 3.25]], ROLL.rim);
    pinEvent(w, "rim", POCKETS[target]);
    return;
  }
  if (p.act === "rim") {
    if (runPath(p)) releaseBall(w, g, i);
    return;
  }
  if (p.act === "sink") {
    const k = Math.min(1, p.t / p.dur), to = POCKETS[p.route], from = ROUTES[p.route].at(-1)!;
    p.pos = [from[0] + (to[0] - from[0]) * k, BALL_R - 1.05 * k, from[2] + (to[2] - from[2]) * k];
    if (p.t < p.dur) return;
    if (g.x.lit < 0) go(p, "hidden");
    else releaseBall(w, g, i);
  }
}

/** Advance the two independent balls and return the bitmask of pockets earned on this step. */
export function stepTable(w: World, g: PinTable, order: readonly number[]): number {
  const before = g.x.sunk;
  for (const p of g.parts) p.t += STEP;
  for (let i = 0; i < ICONS.length; i++) {
    const pad = g.parts[i], pocket = g.parts[POCKET + i];
    if (pad.act !== "hidden" && (pad.act !== "flip" || pad.t >= pad.dur)) {
      const charging = g.x.deliberate && g.x.settle < 1;
      mark(pad, i === g.x.arm ? charging ? "charge" : "armed" : i === g.x.lit ? "ready" : "idle");
    }
    if (pocket.act !== "sink" || pocket.t >= pocket.dur) {
      mark(pocket, i === g.x.lit ? "lit" : g.x.sunk & (1 << i) ? "earned" : "sleep");
    }
  }
  for (let i = BANK; i < FIRST; i++) if (g.parts[i].act === "hit" && g.parts[i].t >= g.parts[i].dur) mark(g.parts[i], "idle");
  for (let i = 0; i < 2; i++) ball(w, g, i, order);
  g.x.shot = g.parts[FIRST].route;
  g.x.roll = g.parts[FIRST].roll;
  return before ^ g.x.sunk;
}
