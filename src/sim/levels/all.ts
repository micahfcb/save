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
import { bathroom } from "./bathroom.ts";
import { storm } from "./storm.ts";
import { space } from "./space.ts";
import { bedroom } from "./bedroom.ts";
import { songland } from "./songland.ts";
import { snowglobe } from "./snowglobe.ts";
import { racetrack } from "./racetrack.ts";
import { court } from "./court.ts";
import { clockwork } from "./clockwork.ts";
import { building } from "./building.ts";
import { tapestry } from "./tapestry.ts";
import { mirrors } from "./mirrors.ts";
import { lunchbox } from "./lunchbox.ts";
import { stage } from "./stage.ts";
import { snowbowl } from "./snowbowl.ts";
import { pool } from "./pool.ts";
import { playground } from "./playground.ts";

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
  bathroom,
  storm,
  space,
  bedroom,
  songland,
  snowglobe,
  racetrack,
  court,
  clockwork,
  building,
  tapestry,
  mirrors,
  lunchbox,
  stage,
  snowbowl,
  pool,
  playground,
};
