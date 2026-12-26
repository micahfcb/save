import type { BossId, WorldId } from "../contract.ts";
import { dragon } from "./bosses/dragon.ts";
import { ghost } from "./bosses/ghost.ts";
import { octopus } from "./bosses/octopus.ts";
import { pitch } from "./bosses/pitch.ts";
import { robot } from "./bosses/robot.ts";
import { scribble } from "./bosses/scribble.ts";
import { sock } from "./bosses/sock.ts";
import { vacuum } from "./bosses/vacuum.ts";
import { word } from "./bosses/word.ts";
import type { BossSound, WorldSound } from "./kinds.ts";
import { LEVEL_SOUNDS } from "./levels/all.ts";
import { chalk } from "./worlds/chalk.ts";
import { comic } from "./worlds/comic.ts";
import { crayon } from "./worlds/crayon.ts";
import { felt } from "./worlds/felt.ts";
import { mosaic } from "./worlds/mosaic.ts";
import { origami } from "./worlds/origami.ts";
import { painting } from "./worlds/painting.ts";
import { popup } from "./worlds/popup.ts";
import { tin } from "./worlds/tin.ts";

/** The first nine. The levels from 10 on are one line each in levels/, and come in here when `load` was asked for them. */
export const WORLDS: Partial<Record<WorldId, WorldSound>> = { painting, comic, popup, tin, felt, mosaic, chalk, origami, crayon };
export const BOSSES: Partial<Record<BossId, BossSound>> = { ghost, word, pitch, robot, sock, octopus, vacuum, dragon, scribble };

const loads = new Map<BossId, Promise<void>>();
/** Brings the sound of a later level. Without a net it is silent, and the next visit asks again. */
export function load(id: BossId): Promise<void> {
  const late = LEVEL_SOUNDS[id]; let p = loads.get(id);
  if (!late || BOSSES[id]) return Promise.resolve();
  if (!p) { p = late.sound().then((m) => { WORLDS[late.world] = m.world; BOSSES[id] = m.boss; }, () => { loads.delete(id); }); loads.set(id, p); }
  return p;
}
