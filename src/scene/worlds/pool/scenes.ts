/** Staged moments of the pool for the test page (src/scene/dev/world.ts). The game never loads them. */
import type { GameState } from "../../../contract.ts";
import { makePumps } from "../../../sim/bosses/splash-pumps.ts";

type Base = (at: [number, number, number], heading: number) => GameState;
const him = (s: GameState, act: string, t: number, dur: number, x: Record<string, number>, pos: [number, number, number] = [0, 0, -2.4]) => { s.phase = "boss"; s.boss = { id: "splash", pos, vel: [0, 0, 0], heading: Math.PI, stage: 1, act, t, dur, size: 1, solid: 1, x: { left: 3, ...x }, parts: makePumps(1) }; for (const p of s.boss.parts!) p.act = x.on ? "on" : "free"; return s; };
const team = (s: GameState) => { s.units = s.units.filter((u) => u.side === "hero").slice(0, 3); return s; };
export const scenes = {
  /** The two pumps at work, and he is bursting. */
  trick: (base: Base) => { const s = him(team(base([-4.7, 0, 3.4], 0.6)), "gulp", 1, 0, { on: 2, air: 0.8 }); s.units[1].pos = [4.7, 0, 3.4]; s.units[1].act = "cheer"; s.units[1].heading = -0.6; s.units[2].pos = [9, 0, 9]; return s; },
  flat: (base: Base) => him(team(base([0.6, 0, 6.6], 0)), "flop", 1.2, 6.5, { air: 0 }, [0, 0, 1.4]),
  whirl: (base: Base) => him(team(base([0, 0, 11], 0)), "fly", 0.9, 2.3, { air: 0.6 }, [1.5, 3, -1]),
  dizzy: (base: Base) => him(team(base([0, 0, 6.5], 0)), "dizzy", 1.2, 8, { left: 0 }, [0, 0, 1.2]),
  jet: (base: Base) => him(team(base([-2.5, 0, 9], 0.1)), "squirt", 0.35, 0.7, { tx: 7, tz: 13 }),
  gush: (base: Base) => { const s = team(base([-4.7, 0, 3.4], 0.7)); const parts = makePumps(1); parts[0].act = "on"; s.idea = { x: { r: 5.8, on: 1, stay: 0, stayAt: -1, stayT: 0, near: 0, knows: 0 }, parts: [...parts, { id: "fountain", pos: [0, 0, -2.4], heading: 0, act: "spray", t: 0.8, dur: 1.5 }] }; return s; },
};
