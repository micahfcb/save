import type { LateRecipes } from "../types.ts";
import { bossSounds } from "./sounds-boss.ts";
import { heroSounds } from "./sounds-hero.ts";
import { placeSounds } from "./sounds-place.ts";
export { loud } from "./loud.ts";
export const packs: LateRecipes["packs"] = { world: placeSounds, boss: bossSounds, hero: heroSounds };
