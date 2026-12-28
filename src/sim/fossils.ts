import { STEP, type Boss, type V3 } from "../contract.ts";
import { CACHE, FOSSILS, PILES, SOCKETS, STANDS } from "../worlds/fossildig.ts";
import { dirX, dirZ, headingOf, hyp } from "./math.ts";
import { active, at, isFit, say, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number] & { from: V3 };
export type FossilBed = { parts: Part[]; x: Record<string, number> };
export const SLOT = FOSSILS.length, STASH = SLOT * 2;
export const MISFIT = -2;
const PIECE_REACH = 1.83, FIT_REACH = 1.65, MISFIT_REACH = 0.72;

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

export function fossils(count: number): FossilBed {
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), from: at(pos), heading: 0, act, t: 0, dur: 0 });
  return {
    parts: [
      ...FOSSILS.map((shape, i) => part(`bone-${shape}`, PILES[i], i < count ? "ready" : "hidden")),
      ...SOCKETS.map(({ id }, i) => part(id, STANDS[i], i < count ? "open" : "hidden")),
      part("cache", CACHE, "hidden"),
    ],
    x: { count, filled: 0, held: -1, by: -1, fit: -1, slot: -1, stolen: -1, joke: 0 },
  };
}

export function fossilEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function fossilGrab(g: FossilBed, x: number, z: number, reach: number): number | null {
  if (g.x.fit >= 0) return null;
  const distance = (p: Part) => hyp(p.pos[0] - x, p.pos[2] - z);
  if (g.x.held >= 0) {
    const i = SLOT + g.x.held, p = g.parts[i];
    if (p.act === "open" && distance(p) < Math.min(reach, FIT_REACH)) return -2 - i;
  }
  let best = Math.min(reach, g.x.held >= 0 ? MISFIT_REACH : PIECE_REACH), id: number | null = null;
  const first = g.x.held >= 0 ? SLOT : 0, act = g.x.held >= 0 ? "open" : "ready";
  for (let i = first; i < first + g.x.count; i++) {
    const p = g.parts[i], d = distance(p);
    if (p.act !== act || d >= best) continue;
    best = d;
    id = -2 - i;
  }
  return id;
}

const home = (g: FossilBed, i: number) => g.x.stolen === i ? CACHE : PILES[i];
function send(p: Part, act: string, dur: number): void {
  p.from = at(p.pos);
  go(p, act, dur);
}
function drop(g: FossilBed): void {
  send(g.parts[g.x.held], "back", 0.48);
  g.x.held = g.x.by = -1;
}

export function useFossil(w: World, g: FossilBed, i: number, by = active(w).id): boolean {
  if (g.x.fit >= 0) return false;
  if (g.x.held < 0 && i >= 0 && i < g.x.count && g.parts[i].act === "ready") {
    g.x.held = i;
    g.x.by = by;
    send(g.parts[i], "held", 0.2);
    fossilEvent(w, "take", g.parts[i].pos);
    return true;
  }
  if (g.x.held < 0 || i < SLOT || i >= SLOT + g.x.count || g.parts[i].act !== "open") return false;
  g.x.fit = g.x.held;
  g.x.slot = i - SLOT;
  g.x.held = g.x.by = -1;
  send(g.parts[g.x.fit], "fitting", 0.34);
  fossilEvent(w, "place", g.parts[i].pos);
  return true;
}

function arc(p: Part, target: V3, height: number): void {
  const k = Math.min(1, p.t / p.dur), [x, y, z] = p.from;
  p.heading = headingOf(target[0] - x, target[2] - z);
  if (k === 1) {
    p.pos = at(target);
    return;
  }
  p.pos[0] = x + (target[0] - x) * k;
  p.pos[1] = y + (target[1] - y) * k + Math.sin(Math.PI * k) * height;
  p.pos[2] = z + (target[2] - z) * k;
}

function hold(w: World, g: FossilBed, p: Part): void {
  if (g.x.by < 0) return;
  const u = w.byId.get(g.x.by);
  const partnerLesson = !!g.x.teach || !!g.x.demo;
  if (!u || !isFit(u) || u.act === "squashed" || u.carries !== undefined || (u.id !== w.state.active && !partnerLesson)) {
    drop(g);
    return;
  }
  const h = u.heading, target: V3 = [u.pos[0] + 0.53 * dirX(h), u.pos[1] + 1.2, u.pos[2] + 0.53 * dirZ(h)];
  if (p.t < p.dur) arc(p, target, 0.12);
  else p.pos = target;
  p.heading = h;
}

/** Returns the matched shape on contact or MISFIT for an incorrect socket. */
export function stepFossils(w: World, g: FossilBed): number {
  let result = -1;
  for (const p of g.parts) p.t += STEP;
  g.x.joke = Math.max(0, g.x.joke - STEP);
  for (let i = 0; i < g.x.count; i++) {
    const p = g.parts[i], s = g.parts[SLOT + i];
    if (p.act === "held") hold(w, g, p);
    if (p.act === "fit") {
      p.pos = at(s.pos);
      p.heading = s.heading;
    }
    if (p.act === "back" || p.act === "stolen") {
      const taken = p.act === "stolen";
      arc(p, home(g, i), taken ? 1.4 : 0.68);
      if (p.t >= p.dur) {
        go(p, "ready");
        if (taken) fossilEvent(w, "stash", p.pos);
      }
    }
    if (p.act !== "fitting") continue;
    const target = g.parts[SLOT + g.x.slot];
    arc(p, target.pos, 0.48);
    if (p.t < p.dur) continue;
    const correct = g.x.slot === i;
    g.x.fit = g.x.slot = -1;
    if (correct) {
      go(p, "fit");
      p.heading = s.heading;
      go(s, "filled");
      g.x.filled++;
      if (g.x.stolen === i) {
        g.x.stolen = -1;
        go(g.parts[STASH], "hidden");
      }
      fossilEvent(w, "fit", p.pos);
      result = i;
    } else {
      g.x.joke = 0.8;
      fossilEvent(w, "wrong", p.pos);
      send(p, "back", 0.57);
      result = MISFIT;
    }
  }
  return result;
}

export function stealFossil(w: World, g: FossilBed): boolean {
  const i = g.parts.slice(0, g.x.count).findIndex(p => p.act === "fit");
  if (i < 0 || g.x.stolen >= 0) return false;
  const p = g.parts[i];
  g.x.stolen = i;
  g.x.filled--;
  go(g.parts[SLOT + i], "open");
  go(g.parts[STASH], "ready");
  send(p, "stolen", 0.86);
  fossilEvent(w, "steal", p.pos);
  return true;
}

export function restoreFossil(g: FossilBed, i: number): void {
  g.x.filled--;
  go(g.parts[SLOT + i], "open");
  send(g.parts[i], "back", 0.57);
}

export function fossilHint(g: FossilBed, from: V3): { hint: string; at: V3 } | null {
  if (g.x.fit >= 0) return null;
  const held = g.x.held;
  if (held >= 0) return { hint: `fit-${FOSSILS[held]}`, at: g.parts[SLOT + held].pos };
  const ready = g.parts.slice(0, g.x.count).map((p, i) => ({ p, i }))
    .filter(({ p }) => p.act === "ready")
    .sort((a, b) => hyp(a.p.pos[0] - from[0], a.p.pos[2] - from[2]) - hyp(b.p.pos[0] - from[0], b.p.pos[2] - from[2]));
  const first = ready[0];
  return first ? { hint: `bone-${FOSSILS[first.i]}`, at: first.p.pos } : null;
}
