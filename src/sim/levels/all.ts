/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { WorldId } from "../../contract.ts";
import type { LevelTable } from "./index.ts";
import { painting } from "./painting.ts";
import { comic } from "./comic.ts";
import { popup } from "./popup.ts";
import { tin } from "./tin.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { chalk } from "./chalk.ts";
import { origami } from "./origami.ts";
import { crayon } from "./crayon.ts";
import { snowglobe } from "./snowglobe.ts";

export const LEVEL_TABLES: Partial<Record<WorldId, LevelTable[]>> = {
  painting,
  comic,
  popup,
  tin,
  felt,
  mosaic,
  chalk,
  origami,
  crayon,
  snowglobe,
};
