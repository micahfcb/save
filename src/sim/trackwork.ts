import { STEP, type Boss, type V3 } from "../contract.ts";
import { GAP_NODES, PILLOW, RACKS, SHAPES, TRACK } from "../worlds/trainroom.ts";
import { clamp, dirX, dirZ, headingOf, hyp, wrap } from "./math.ts";
import { active, at, isFit, say, type Body, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number] & { from: V3 };
export type Railway = { parts: Part[]; x: Record<string, number> };
export const GAP = 3, CUSHION = 6, SIGNAL = 7, CART = 8, WRONG = -2;
export const GAP_HALF = 1.075;
const RACK_REACH = 1.95, LAY_REACH = 1.8, WRONG_REACH = 0.85;
const MILE = [0];
for (let i = 1; i < TRACK.length; i++) {
  MILE.push(MILE[i - 1] + hyp(TRACK[i][0] - TRACK[i - 1][0], TRACK[i][2] - TRACK[i - 1][2]));
}
const TANGENT = TRACK.map((_, i) => {
  const a = TRACK[Math.max(0, i - 1)], b = TRACK[Math.min(TRACK.length - 1, i + 1)];
  return headingOf(b[0] - a[0], b[2] - a[2]);
});

export const TRACK_END = MILE[MILE.length - 1];
export const GAP_MILES = GAP_NODES.map(i => MILE[i]);
export const TRACK_ROUNDS: readonly (readonly number[])[] = [[0], [0, 1], [1, 2]];

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

export function onTrack(p: { pos: V3; heading: number }, mile: number): void {
  const side = clamp(mile, 0, TRACK_END);
  let i = 1;
  while (side > MILE[i] && i < MILE.length - 1) i++;
  const a = TRACK[i - 1], b = TRACK[i], k = (side - MILE[i - 1]) / (MILE[i] - MILE[i - 1]);
  for (const j of [0, 1, 2] as const) p.pos[j] = a[j] + (b[j] - a[j]) * k;
  p.heading = TANGENT[i - 1] + wrap(TANGENT[i] - TANGENT[i - 1]) * k;
}

export function railway(missing: readonly number[], bridge: boolean, cart = false): Railway {
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), from: at(pos), heading: 0, act, t: 0, dur: 0 });
  const gaps = SHAPES.map((shape, i) => {
    const p = part(`gap-${shape}`, TRACK[GAP_NODES[i]], missing.includes(i) ? "open" : "filled");
    p.heading = TANGENT[GAP_NODES[i]];
    return p;
  });
  const parts = [
    ...SHAPES.map((shape, i) => part(`piece-${shape}`, RACKS[i], i === 2 && !bridge ? "hidden" : "ready")),
    ...gaps, part("pillow", PILLOW, "ready"), part("signal", TRACK[0], "hidden"), part("cart", TRACK[0], cart ? "roll" : "hidden"),
  ];
  onTrack(parts[CART], 0);
  return { parts, x: { rail: 0, speed: 0, need: missing[0], count: missing.length, done: 0, held: -1, by: -1, lay: -1, gap: -1, sink: 0 } };
}

export function trainEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function brakePoint(g: Railway): number {
  return g.x.need >= 0 ? GAP_MILES[g.x.need] - GAP_HALF : TRACK_END;
}

export function signal(g: Railway, on: boolean): void {
  const p = g.parts[SIGNAL], i = g.x.need;
  if (i >= 0 && on) {
    const [x, , z] = g.parts[GAP + i].pos;
    p.pos = [x, 0, z - 0.92];
    if (p.act !== "red") go(p, "red");
  } else if (p.act !== "hidden") go(p, "hidden");
}

const open = (g: Railway, i: number) => g.parts[GAP + i].act === "open";

export function grabTrack(g: Railway, x: number, z: number, reach: number): number | null {
  if (g.x.lay >= 0) return null;
  const d = (p: Part) => hyp(p.pos[0] - x, p.pos[2] - z);
  if (g.x.held >= 0) {
    const i = g.x.held;
    if (open(g, i) && d(g.parts[GAP + i]) < Math.min(reach, LAY_REACH)) return -2 - GAP - i;
    for (let j = 0; j < SHAPES.length; j++) {
      if (open(g, j) && d(g.parts[GAP + j]) < Math.min(reach, WRONG_REACH)) return -2 - GAP - j;
    }
  }
  let best = Math.min(reach, RACK_REACH), id: number | null = null;
  for (let i = 0; i < SHAPES.length; i++) {
    const p = g.parts[i], distance = d(p);
    if (p.act !== "ready" || distance >= best) continue;
    best = distance;
    id = -2 - i;
  }
  return id;
}

function send(p: Part, act: string, dur: number): void {
  p.from = at(p.pos);
  go(p, act, dur);
}
function putBack(g: Railway): void {
  send(g.parts[g.x.held], "return", 0.52);
  g.x.held = g.x.by = -1;
}

export function useTrack(w: World, g: Railway, i: number, by = active(w).id): boolean {
  if (g.x.lay >= 0 || !g.parts[i]) return false;
  if (i < GAP && g.parts[i].act === "ready") {
    if (g.x.held >= 0) putBack(g);
    g.x.held = i;
    g.x.by = by;
    send(g.parts[i], "held", 0.23);
    trainEvent(w, "take", g.parts[i].pos);
    return true;
  }
  if (g.x.held < 0 || i < GAP || i >= CUSHION || g.parts[i].act !== "open") return false;
  g.x.lay = g.x.held;
  g.x.gap = i - GAP;
  g.x.held = g.x.by = -1;
  send(g.parts[g.x.lay], "fitting", 0.37);
  trainEvent(w, "place", g.parts[i].pos);
  return true;
}

function arc(p: Part, to: V3, high: number): void {
  const k = Math.min(1, p.t / p.dur), [x, y, z] = p.from;
  if (k === 1) { p.pos = at(to); return; }
  p.pos[0] = x + (to[0] - x) * k;
  p.pos[1] = y + (to[1] - y) * k + high * Math.sin(k * Math.PI);
  p.pos[2] = z + (to[2] - z) * k;
}

function ready(u: Body | null | undefined): u is Body {
  return !!u && isFit(u) && u.act !== "squashed" && u.carries === undefined;
}
function carry(w: World, g: Railway, p: Part): void {
  if (g.x.by < 0) return;
  const u = w.byId.get(g.x.by);
  if (!ready(u) || (u.id !== w.state.active && !g.x.teach)) { putBack(g); return; }
  const h = u.heading, target: V3 = [u.pos[0] + 0.46 * dirX(h), u.pos[1] + 0.98, u.pos[2] + 0.46 * dirZ(h)];
  arc(p, target, 0.16);
  p.heading = h;
}

/** Finish one placement or return a rejected piece to its own shelf. */
export function stepWork(w: World, g: Railway): number {
  for (const p of g.parts) p.t += STEP;
  let result = -1;
  for (const [i, rack] of RACKS.entries()) {
    const p = g.parts[i];
    if (p.act === "held") carry(w, g, p);
    if (p.act === "return") {
      arc(p, rack, 0.72);
      if (p.t >= p.dur) go(p, "ready");
    }
    if (p.act !== "fitting") continue;
    const gap = g.parts[GAP + g.x.gap];
    arc(p, gap.pos, 0.6);
    p.heading = gap.heading;
    if (p.t < p.dur) continue;
    const correct = g.x.gap === i;
    g.x.gap = g.x.lay = -1;
    if (!correct) {
      trainEvent(w, "wrong", p.pos);
      send(p, "return", 0.56);
      result = WRONG;
      continue;
    }
    go(gap, "filled");
    go(p, "laid");
    g.x.done++;
    g.x.need = SHAPES.findIndex((_, j) => open(g, j));
    trainEvent(w, "laid", p.pos);
    result = i;
  }
  return result;
}

export function workTarget(g: Pick<Boss, "parts" | "x">): number {
  const p = g.parts;
  if (!p || g.x.lay >= 0 || g.x.need < 0) return -1;
  if (g.x.held >= 0 && p[GAP + g.x.held].act === "open") return GAP + g.x.held;
  return p[g.x.need].act === "ready" ? g.x.need : -1;
}

export function trackHint(g: Railway): { hint: string; at: V3 } | null {
  const i = workTarget(g);
  return i < 0 ? null : { hint: i < GAP ? `track-${SHAPES[i]}` : `lay-${SHAPES[i - GAP]}`, at: g.parts[i].pos };
}
