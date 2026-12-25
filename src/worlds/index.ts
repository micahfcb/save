import type { WorldId, WorldSpec } from "../contract.ts";
import { chalk } from "./chalk.ts";
import { comic } from "./comic.ts";
import { crayon } from "./crayon.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { origami } from "./origami.ts";
import { painting } from "./painting.ts";
import { popup } from "./popup.ts";
import { tin } from "./tin.ts";

export type Level = { world: WorldId; round: 1 | 2 | 3 };
/** Finished levels in playing order. Every level has its own boss, and nobody meets a boss twice. A level that is not here cannot be reached. */
export const LEVELS: Level[] = (["painting", "comic", "popup", "tin", "felt", "mosaic", "chalk", "origami", "crayon"] as const).map((world) => ({ world, round: 1 }));
/** Artworks that hang covered with a cloth in the museum. */
export const COMING: WorldId[] = [];
export const WORLDS: Partial<Record<WorldId, WorldSpec>> = { painting, comic, popup, tin, felt, mosaic, chalk, origami, crayon };
