import type { WorldId, WorldSpec } from "../contract.ts";
import { comic } from "./comic.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { painting } from "./painting.ts";
import { popup } from "./popup.ts";
import { tin } from "./tin.ts";

export type Level = { world: WorldId; round: 1 | 2 | 3 };
/** Finished levels in playing order. A level that is not here cannot be reached. */
export const LEVELS: Level[] = [
  { world: "painting", round: 1 }, { world: "comic", round: 1 }, { world: "popup", round: 1 },
  { world: "painting", round: 2 }, { world: "comic", round: 2 }, { world: "popup", round: 2 },
  { world: "painting", round: 3 }, { world: "comic", round: 3 }, { world: "popup", round: 3 },
  { world: "tin", round: 1 }, { world: "felt", round: 1 }, { world: "felt", round: 2 }, { world: "felt", round: 3 },
  { world: "mosaic", round: 1 }, { world: "mosaic", round: 2 },
];
/** Artworks that hang covered with a cloth in the museum. */
export const COMING: WorldId[] = ["chalk"];
export const WORLDS: Partial<Record<WorldId, WorldSpec>> = { painting, comic, popup, tin, felt, mosaic };
