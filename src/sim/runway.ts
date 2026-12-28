import { STEP, type Boss, type V3 } from "../contract.ts";
import { FALSE_ROW, RUNWAY, SIGNAL_BOX } from "../worlds/cloudport.ts";
import { hyp } from "./math.ts";
import { at, say, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type Lights = { parts: Part[]; x: Record<string, number> };

export const FULL_ROW = [0, 1, 2, 3] as const;
export const SHORT_ROW = [1, 2, 3] as const;
const SIGNAL = 7, REACH = 2.1;

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

export function runway(order: readonly number[], fake = false): Lights {
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
  const crook = part("signal-crook", SIGNAL_BOX, "hidden");
  if (fake) go(crook, "cheat", 1.1);
  return {
    parts: [
      ...RUNWAY.map((pos, i) => part(`lamp-${i}`, pos, i === order[0] ? "next" : order.includes(i) ? "off" : "hidden")),
      ...FALSE_ROW.map((pos, i) => part(`false-${i}`, pos, fake ? "fake" : "hidden")),
      crook,
    ],
    x: { next: order[0], lit: 0, count: order.length, out: -1, missing: -1 },
  };
}

export function airportEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

const lit = (p: Part) => p.act === "on" || p.act === "warning";

/** A lamp blown out behind the hero is relit before the line is complete. Later lights stay lit. */
function readRow(row: Lights): void {
  row.x.next = -1;
  row.x.lit = 0;
  for (const [i, p] of row.parts.slice(0, RUNWAY.length).entries()) {
    if (p.act === "hidden") continue;
    if (lit(p)) { row.x.lit++; continue; }
    const next = row.x.next < 0;
    if (next) row.x.next = i;
    if (p.act !== "dud") p.act = next ? "next" : "off";
  }
}

export function grabLamp(row: Lights, x: number, z: number, reach: number): number | null {
  let best = Math.min(reach, REACH), id: number | null = null;
  for (let i = 0; i < SIGNAL; i++) {
    const p = row.parts[i];
    if (p.act !== "next" && p.act !== "off" && p.act !== "fake") continue;
    const d = hyp(p.pos[0] - x, p.pos[2] - z);
    if (d < best) { best = d; id = -2 - i; }
  }
  return id;
}

/** Reports whether Grab was handled. Only the next real lamp makes progress. */
export function switchLamp(w: World, row: Lights, i: number): boolean {
  const p = row.parts[i];
  if (p?.act === "fake") {
    go(p, "dud", 0.55);
    go(row.parts[SIGNAL], "cheat", 0.75);
    airportEvent(w, "false", p.pos);
    return true;
  }
  if (p?.act !== "off" && p?.act !== "next") return false;
  if (i !== row.x.next) {
    go(p, "dud", 0.42);
    airportEvent(w, "wrong", p.pos);
    return true;
  }
  go(p, "on");
  if (row.x.missing === i) row.x.missing = -1;
  readRow(row);
  airportEvent(w, "light", p.pos);
  return true;
}

export function stepLights(row: Lights): void {
  let again = false;
  for (const [i, p] of row.parts.entries()) {
    p.t += STEP;
    if (p.t < p.dur) continue;
    if (p.act === "dud") {
      go(p, i < RUNWAY.length ? "off" : "fake");
      again = true;
    }
    if (p.act === "cheat") go(p, "working");
  }
  if (again) readRow(row);
}

export function warnedLamp(row: Lights): number {
  for (let i = RUNWAY.length - 1; i >= 0; i--) {
    if (!lit(row.parts[i])) continue;
    go(row.parts[i], "warning");
    return i;
  }
  return -1;
}

export function putOut(w: World, row: Lights): void {
  const i = row.x.out;
  if (i < 0) return;
  go(row.parts[i], "off");
  row.x.missing = i;
  readRow(row);
  airportEvent(w, "out", row.parts[i].pos);
}

export function saveLamp(row: Lights): void {
  if (row.x.out >= 0 && row.parts[row.x.out].act === "warning") go(row.parts[row.x.out], "on");
  row.x.out = -1;
}
