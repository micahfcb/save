import type { BossId, WorldId } from "../../contract.ts";
import { LEVEL_SOUNDS } from "../levels/all.ts";
import { LEVELS } from "../render/levels.ts";
import type { Recipe } from "../render/recipe.ts";
import { chalkSounds } from "./chalk.ts";
import { comicSounds } from "./comic.ts";
import { crayonSounds } from "./crayon.ts";
import { dragonSounds } from "./dragon.ts";
import { energy } from "./energy.ts";
import { feltSounds } from "./felt.ts";
import { clayDrums, game, screens } from "./game.ts";
import { dragonHero, ghostHero, octopusHero, pitchHero, robotHero, scribbleHero, sockHero, vacuumHero, wordHero } from "./heroes.ts";
import { mosaicSounds } from "./mosaic.ts";
import { octopusSounds } from "./octopus.ts";
import { paintingBand, workshop } from "./orchestra.ts";
import { origamiSounds } from "./origami.ts";
import { ghostSounds, paintingSounds } from "./painting.ts";
import { pitchSounds } from "./pitch.ts";
import { popupSounds } from "./popup.ts";
import { robotSounds } from "./robot.ts";
import { scribbleSounds } from "./scribble.ts";
import { sockSounds } from "./sock.ts";
import { throats } from "./throats.ts";
import { tinSounds } from "./tin.ts";
import { vacuumSounds } from "./vacuum.ts";
import { wordSounds } from "./word.ts";

/** What is made when. The first two are ready for the title, the others while a level is prepared: only the band, the place and the boss of this level, and the bosses who are heroes in the team. The levels from 10 on are in levels/. */
export const PACKS = {
  museum: [...screens, ...workshop, ...clayDrums],
  game: [...game, ...energy, ...throats],
  "world.painting": [...paintingBand, ...paintingSounds],
  "world.comic": comicSounds,
  "world.popup": popupSounds,
  "world.tin": tinSounds,
  "world.felt": feltSounds,
  "world.mosaic": mosaicSounds,
  "world.chalk": chalkSounds,
  "world.origami": origamiSounds,
  "world.crayon": crayonSounds,
  "boss.ghost": ghostSounds,
  "boss.word": wordSounds,
  "boss.pitch": pitchSounds,
  "boss.robot": robotSounds,
  "boss.sock": sockSounds,
  "boss.octopus": octopusSounds,
  "boss.vacuum": vacuumSounds,
  "boss.dragon": dragonSounds,
  "boss.scribble": scribbleSounds,
  "hero.ghost": ghostHero,
  "hero.word": wordHero,
  "hero.pitch": pitchHero,
  "hero.robot": robotHero,
  "hero.sock": sockHero,
  "hero.octopus": octopusHero,
  "hero.vacuum": vacuumHero,
  "hero.dragon": dragonHero,
  "hero.scribble": scribbleHero,
} satisfies Partial<Record<PackId, Recipe[]>>;
export type PackId = "museum" | "game" | `world.${WorldId}` | `boss.${BossId}` | `hero.${BossId}` | `shout.${BossId}`;

/** The recipes of a pack, and how loud each one is at full level. A later level brings both with it. "shout" is only what a hero calls in the ending: his `ha` and his `cheer`, out of his own pack. */
export async function recipesOf(pack: PackId): Promise<{ list: Recipe[]; loud: Record<string, number[]> }> {
  if (pack.startsWith("shout.")) { const { list, loud } = await recipesOf(pack.replace("shout", "hero") as PackId); return { list: list.filter((r) => /\.(ha|cheer)$/.test(r.name)), loud }; }
  const here = (PACKS as Partial<Record<PackId, Recipe[]>>)[pack];
  if (here) return { list: here, loud: LEVELS };
  const [kind, id] = pack.split(".") as ["world" | "boss" | "hero", string], late = kind === "world" ? Object.values(LEVEL_SOUNDS).find((l) => l.world === id) : LEVEL_SOUNDS[id as BossId];
  if (!late) return { list: [], loud: {} };
  const { packs, loud } = await late.recipes();
  return { list: packs[kind], loud };
}
