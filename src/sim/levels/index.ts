import type { CrookKind, LevelSetup, WorldId } from "../../contract.ts";
import { chalk } from "./chalk.ts";
import { comic } from "./comic.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { origami } from "./origami.ts";
import { popup } from "./popup.ts";
import { painting } from "./painting.ts";
import { tin } from "./tin.ts";
import { crayon } from "./crayon.ts";

/** Who comes in which wave. The order is the order of the starting places: the first ones are the nearest. */
export type LevelTable = { waves: CrookKind[][]; /** The same waves with fewer of them, for whoever has a hard time (see `startWave`). Just as many waves, so a level can go on after a loss. */ gentle?: CrookKind[][] };
/** The register. A world that is not here cannot be played. One table for each round that exists. */
export const LEVEL_TABLES: Partial<Record<WorldId, LevelTable[]>> = { painting, comic, popup, tin, felt, mosaic, chalk, origami, crayon };

export function tableFor(s: LevelSetup): LevelTable {
  const t = LEVEL_TABLES[s.world]?.[s.round - 1];
  if (!t) throw new Error(`No waves for ${s.world}, round ${s.round}`);
  return t;
}
