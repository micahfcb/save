import type { Recipe } from "../render/recipe.ts";
import { comicSounds } from "./comic.ts";
import { energy } from "./energy.ts";
import { feltSounds } from "./felt.ts";
import { clayDrums, game, screens } from "./game.ts";
import { ghostHero, octopusHero, pitchHero, robotHero, sockHero, wordHero } from "./heroes.ts";
import { mosaicSounds } from "./mosaic.ts";
import { octopusSounds } from "./octopus.ts";
import { paintingBand, workshop } from "./orchestra.ts";
import { ghostSounds, paintingSounds } from "./painting.ts";
import { pitchSounds } from "./pitch.ts";
import { popupSounds } from "./popup.ts";
import { robotSounds } from "./robot.ts";
import { sockSounds } from "./sock.ts";
import { throats } from "./throats.ts";
import { tinSounds } from "./tin.ts";
import { wordSounds } from "./word.ts";

/** What is made when. The first two are ready for the title, the others while a level is prepared: only the band, the place and the boss of this level, and the bosses who are heroes in the team. A new world or boss adds one line. */
export const PACKS = {
  museum: [...screens, ...workshop, ...clayDrums],
  game: [...game, ...energy, ...throats],
  "world.painting": [...paintingBand, ...paintingSounds],
  "world.comic": comicSounds,
  "world.popup": popupSounds,
  "world.tin": tinSounds,
  "world.felt": feltSounds,
  "world.mosaic": mosaicSounds,
  "boss.ghost": ghostSounds,
  "boss.word": wordSounds,
  "boss.pitch": pitchSounds,
  "boss.robot": robotSounds,
  "boss.sock": sockSounds,
  "boss.octopus": octopusSounds,
  "hero.ghost": ghostHero,
  "hero.word": wordHero,
  "hero.pitch": pitchHero,
  "hero.robot": robotHero,
  "hero.sock": sockHero,
  "hero.octopus": octopusHero,
} satisfies Record<string, Recipe[]>;
export type PackId = keyof typeof PACKS;
