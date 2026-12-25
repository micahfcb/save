import type { CrookKind, LevelSetup, WorldId } from "../../contract.ts";
import { comic } from "./comic.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { popup } from "./popup.ts";
import { painting } from "./painting.ts";
import { tin } from "./tin.ts";

/** Who comes in which wave. The order is the order of the starting places: the first ones are the nearest. */
export type LevelTable = { waves: CrookKind[][] };
/** The register. A world that is not here cannot be played. One table for each round. */
export const LEVEL_TABLES: Partial<Record<WorldId, [LevelTable, LevelTable, LevelTable]>> = { painting, comic, popup, tin, felt, mosaic };

export function tableFor(s: LevelSetup): LevelTable {
  const t = LEVEL_TABLES[s.world]?.[s.round - 1];
  if (!t) throw new Error(`No waves for ${s.world}, round ${s.round}`);
  return t;
}
