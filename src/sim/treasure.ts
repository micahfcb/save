import { STEP, type Boss, type V3 } from "../contract.ts";
import { DIGS, MAP, PALM_X, ROCK_Z, SHELL } from "../worlds/treasurecove.ts";
import { headingOf, hyp } from "./math.ts";
import { active, at, flatDist, say, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type Beach = { parts: Part[]; x: Record<string, number> };
export const BOARD = 0, PALM = 1, ROCK = 2, CONCH = 3, SAND = 4, CHEST = SAND + DIGS.length;
const CLUES = ["palm", "rock", "shell"] as const;
const BOARD_REACH = 2.05, DIG_REACH = 1.22, CLUE_REACH = 2.42;
const DIG_TIME = 0.63, ROCK_TIME = 0.76;

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

function point(p: Part, target: V3): void {
  p.heading = headingOf(target[0] - p.pos[0], target[2] - p.pos[2]);
}

export const plot = (seed: number, stage: number) => (Math.abs(Math.trunc(seed)) + 5 * stage) % DIGS.length;

export function beach(target: number, stage = 1): Beach {
  const [x, , z] = DIGS[target];
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
  const parts = [
    part("map", MAP, "ready"), part("palm", [PALM_X, 0, z], "clue"),
    part("rock", [x, 0, ROCK_Z], "clue"), part("shell", SHELL, "clue"),
    ...DIGS.map((p, i) => part(`dig-${i}`, p, "sand")), part("chest", DIGS[target], "hidden"),
  ];
  for (let i = PALM; i <= CONCH; i++) point(parts[i], DIGS[target]);
  return {
    parts,
    x: {
      read: 0, stale: 0, clues: 0, treasure: target, fake: -1, dig: -1, by: -1, open: 0, aid: 0,
      turn: stage === 1 ? 0 : stage === 2 ? Math.PI / 2 : -Math.PI / 2,
      shiftFrom: x, shiftTo: x, moved: 0,
    },
  };
}

export function treasureEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function digTarget(g: Beach, x: number, z: number, reach: number): number | null {
  const near = (p: Part, r: number) => hyp(p.pos[0] - x, p.pos[2] - z) < Math.min(r, reach);
  if (g.x.open || g.x.dig >= 0) return null;
  if ((!g.x.read || g.x.stale) && near(g.parts[BOARD], BOARD_REACH)) return -2 - BOARD;
  if (!g.x.read) return null;
  for (let i = SAND; i < CHEST; i++) {
    const p = g.parts[i];
    if (p.act === "sand" && near(p, DIG_REACH)) return -2 - i;
  }
  return null;
}

export function useMap(w: World, g: Beach, i: number, by = active(w).id): boolean {
  if (g.x.dig >= 0 || g.x.open) return false;
  if (i === BOARD) {
    if (g.x.read && !g.x.stale) return false;
    g.x.read = 1;
    g.x.stale = 0;
    go(g.parts[BOARD], "read");
    treasureEvent(w, "read", MAP);
    return true;
  }
  if (!g.x.read || i < SAND || i >= CHEST || g.parts[i].act !== "sand") return false;
  g.x.dig = i - SAND;
  g.x.by = by;
  go(g.parts[i], "dig", DIG_TIME);
  treasureEvent(w, "dig", g.parts[i].pos);
  return true;
}

export function moveRock(w: World, g: Beach, dir: number): void {
  const old = g.x.treasure, row = Math.floor(old / 3), column = old % 3;
  g.x.treasure = row * 3 + (column + dir + 3) % 3;
  g.x.fake = old;
  g.x.moved = 1;
  g.x.stale = 1;
  g.x.clues &= 1;
  g.x.shiftFrom = g.parts[ROCK].pos[0];
  g.x.shiftTo = DIGS[g.x.treasure][0];
  go(g.parts[ROCK], "slide", ROCK_TIME);
  go(g.parts[CONCH], "clue");
  go(g.parts[BOARD], "stale");
  // A previous guess at the old crossing can still reveal the decoy.
  for (const i of [old, g.x.treasure]) if (g.parts[SAND + i].act === "empty") go(g.parts[SAND + i], "sand");
  treasureEvent(w, "move", g.parts[ROCK].pos);
}

function readBeach(w: World, g: Beach): void {
  if (!g.x.read || g.x.open || g.parts[ROCK].act === "slide") return;
  const a = active(w);
  for (let i = PALM; i <= CONCH; i++) {
    const p = g.parts[i], bit = 1 << (i - PALM);
    if (g.x.clues & bit || p.act === "slide" || flatDist(a.pos, p.pos) >= CLUE_REACH) continue;
    g.x.clues |= bit;
    go(p, "seen");
    treasureEvent(w, "clue", p.pos);
  }
}

export function stepBeach(w: World, g: Beach): "found" | "false" | "empty" | null {
  for (const p of g.parts) p.t += STEP;
  const r = g.parts[ROCK], chest = g.parts[CHEST];
  if (r.act === "slide") {
    const k = Math.min(1, r.t / r.dur), ease = k * k * (3 - 2 * k);
    r.pos[0] = g.x.shiftFrom + (g.x.shiftTo - g.x.shiftFrom) * ease;
    if (k === 1) {
      go(r, "clue");
      point(r, DIGS[g.x.treasure]);
      point(g.parts[CONCH], DIGS[g.x.treasure]);
    }
  }
  readBeach(w, g);
  if (chest.act === "false" && chest.t >= chest.dur) go(chest, "hidden");
  for (const p of g.parts.slice(SAND, CHEST)) if (p.act === "empty" && p.t >= p.dur) go(p, "sand");
  const i = g.x.dig, p = g.parts[SAND + i];
  if (i < 0 || p.t < p.dur) return null;
  g.x.dig = g.x.by = -1;
  if (i === g.x.treasure && r.act !== "slide") {
    g.x.open = 1;
    go(p, "found");
    chest.pos = at(p.pos);
    go(chest, "open");
    treasureEvent(w, "found", p.pos);
    return "found";
  }
  go(p, "empty", 8.2);
  if (i === g.x.fake) {
    g.x.fake = -1;
    chest.pos = at(p.pos);
    go(chest, "false", 1.24);
    treasureEvent(w, "false", p.pos);
    return "false";
  }
  treasureEvent(w, "empty", p.pos);
  return "empty";
}

export function mapHint(g: Beach): { hint: string; at: V3 | null } | null {
  if (g.x.open || g.x.dig >= 0) return null;
  if (!g.x.read || g.x.stale) return { hint: "map", at: MAP };
  if (g.x.aid) return { hint: "dig", at: DIGS[g.x.treasure] };
  for (const [i, hint] of CLUES.entries()) if (!(g.x.clues & (1 << i))) return { hint, at: g.parts[PALM + i].pos };
  return { hint: "cross", at: null };
}
