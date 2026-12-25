import type { GameEvent, LevelSetup, WorldId } from "../../contract.ts";
import { createGame } from "../../sim/index.ts";
import { PLAYERS } from "../../sim/players/index.ts";
import { createCamera } from "../../sim/players/run.ts";
import type { Scene } from "./script.ts";

/** A level by the real rules, played by one of their test players. It ends 8 s after the result. */
export function realLevel(who = "planner", seed = 4, round: 1 | 2 | 3 = 1, world: WorldId = "painting", more: Partial<LevelSetup> = {}): Scene {
  const setup = { world, round, seed, pals: 3, losses: 0, help: 0, ...more };
  const dry = createGame(setup), player = PLAYERS[who](seed), camera = createCamera();
  let end = 0; while (end < 420 && dry.state.phase !== "won" && dry.state.phase !== "lost") { dry.step(player(dry.state, camera(dry.state))); end = dry.state.time; }
  const g = createGame(setup), again = PLAYERS[who](seed), eye = createCamera();
  return { state: g.state, seconds: end + 8, step(): GameEvent[] { g.step(again(g.state, eye(g.state))); return g.state.events; } };
}
