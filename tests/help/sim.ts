import type { CrookKind, Input, LevelSetup, WorldId } from "../../src/contract.ts";
import { createWorld, step } from "../../src/sim/index.ts";
import { LEVEL_TABLES } from "../../src/sim/levels/all.ts";
import { WORLDS } from "../../src/worlds/index.ts";
import { headingOf } from "../../src/sim/math.ts";
import type { Tune } from "../../src/sim/tuning.ts";
import { active, addUnit, setAct, units, type Body, type World } from "../../src/sim/world.ts";

/** All worlds that have rules, also those that no level uses yet. `WORLD=bathroom node --test tests/sim-*.test.ts` checks one of them. */
export const READY = (process.env.WORLD?.split(",") ?? Object.keys(WORLDS)) as WorldId[];
export const setup = (more: Partial<LevelSetup> = {}): LevelSetup => ({ world: "painting", round: 1, seed: 7, pals: 3, losses: 0, help: 0, ...more });
/** The rounds that this world has. `roundOf`: this round, or the last one before it that exists. */
export const roundsOf = (world: WorldId) => LEVEL_TABLES[world]!.map((_, i) => (i + 1) as LevelSetup["round"]);
export const roundOf = (world: WorldId, round: number) => Math.min(round, roundsOf(world).length) as LevelSetup["round"];
export const input = (more: Partial<Input> = {}): Input => ({ move: [0, 0], action: false, swap: false, camera: 0, ...more });

/** An empty square in the first wave: the hero stands where the test wants, and only the crooks of the test are there. */
export function stage(x = 0, z = 6, more: Partial<LevelSetup> = {}, trial: Partial<Tune> = {}): World {
  const w = createWorld(setup(more), trial);
  while (w.state.phase !== "wave") step(w, input());
  w.state.units = units(w).filter((u) => u.side === "hero");
  for (const id of [...w.byId.keys()]) if (!w.state.units.some((u) => u.id === id)) w.byId.delete(id);
  // The others wait far away and out of every line.
  for (const u of units(w)) if (u.kind === "pal") put(u, 16, 13);
  put(active(w), x, z);
  active(w).heading = 0;
  w.state.left = 1;
  w.lonely = -999;
  w.visit.empty = -999;
  return w;
}
export function put(u: Body, x: number, z: number): Body {
  u.pos[0] = x;
  u.pos[2] = z;
  u.mind.vx = u.mind.vz = 0;
  return u;
}
/** A crook who stays where he is put: he has just been startled, or lies there dizzy. */
export function crook(w: World, kind: CrookKind, x: number, z: number, act: "idle" | "dizzy" | "stuck" | "flat" = "idle", dur = 60): Body {
  const u = addUnit(w, "crook", kind, x, 0, z);
  const a = active(w);
  u.heading = headingOf(a.pos[0] - x, a.pos[2] - z);
  if (act !== "idle") setAct(u, act, dur);
  return u;
}
export type Log = Record<string, number> & { all: { t: number; e: World["state"]["events"][number] }[] };
/** Runs for some seconds and keeps what happened. `hand` gets the seconds since the start of this run. */
export function run(w: World, seconds: number, hand: Partial<Input> | ((t: number, w: World) => Partial<Input>) = {}, until?: (w: World) => boolean): Log {
  const log = { all: [] } as unknown as Log;
  const n = Math.round(seconds * 60);
  for (let i = 0; i < n; i++) {
    step(w, input(typeof hand === "function" ? hand(i / 60, w) : hand));
    for (const e of w.state.events) {
      (log as Record<string, number>)[e.type] = ((log as Record<string, number>)[e.type] ?? 0) + 1;
      log.all.push({ t: i / 60, e });
    }
    if (until?.(w)) break;
  }
  return log;
}
export const has = (log: Log, type: string) => (log[type] ?? 0) > 0;
export { active, units };
