import type { BossId, WorldId } from "../contract.ts";
import { ghost } from "./bosses/ghost.ts";
import { octopus } from "./bosses/octopus.ts";
import { pitch } from "./bosses/pitch.ts";
import { robot } from "./bosses/robot.ts";
import { sock } from "./bosses/sock.ts";
import { word } from "./bosses/word.ts";
import type { BossSound, WorldSound } from "./kinds.ts";
import { comic } from "./worlds/comic.ts";
import { felt } from "./worlds/felt.ts";
import { mosaic } from "./worlds/mosaic.ts";
import { painting } from "./worlds/painting.ts";
import { popup } from "./worlds/popup.ts";
import { tin } from "./worlds/tin.ts";

/** A finished world or boss is one line here. */
export const WORLDS: Partial<Record<WorldId, WorldSound>> = { painting, comic, popup, tin, felt, mosaic };
export const BOSSES: Partial<Record<BossId, BossSound>> = { ghost, word, pitch, robot, sock, octopus };
