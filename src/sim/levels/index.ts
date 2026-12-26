import type { CrookKind, LevelSetup } from "../../contract.ts";
import { LEVEL_TABLES } from "./all.ts";
import type { WaveIdea } from "./idea.ts";

/** Who comes in which wave. The order is the order of the starting places: the first ones are the nearest. */
export type LevelTable = { waves: CrookKind[][]; /** The same waves with fewer of them, for whoever has a hard time (see `startWave`). Just as many waves, so a level can go on after a loss. */ gentle?: CrookKind[][]; /** A small thing of the idea of the boss, already in the waves. */ idea?: WaveIdea };

export function tableFor(s: LevelSetup): LevelTable {
  const t = LEVEL_TABLES[s.world]?.[s.round - 1];
  if (!t) throw new Error(`No waves for ${s.world}, round ${s.round}`);
  return t;
}
