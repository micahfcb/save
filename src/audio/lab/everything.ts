/** Every level at once, for the tests and the desk. The game never does this. */
import type { BossId, WorldId } from "../../contract.ts";
import { LEVEL_SOUNDS } from "../levels/all.ts";
import { load } from "../places.ts";
import { LEVELS } from "../render/levels.ts";
import type { Recipe } from "../render/recipe.ts";
import { PACKS, type PackId } from "../sounds/packs.ts";
import type { Demo } from "./script.ts";

export const LATE = Object.keys(LEVEL_SOUNDS) as BossId[];
const first = { painting: "ghost", comic: "word", popup: "pitch", tin: "robot", felt: "sock", mosaic: "octopus", chalk: "vacuum", origami: "dragon", crayon: "scribble" } as const;
/** Which boss lives where, also before the rules of a world are finished. */
export const BOSS_OF = { ...first, ...Object.fromEntries(LATE.map((id) => [LEVEL_SOUNDS[id]!.world, id])) } as typeof first & Partial<Record<WorldId, BossId>>;
export type Place = keyof typeof BOSS_OF;
await Promise.all(LATE.map(load));
export const packs: Partial<Record<PackId, Recipe[]>> = { ...PACKS };
export const loud: Record<string, number[]> = { ...LEVELS };
/** The scripted fight of each later level. */
export const DEMOS: Partial<Record<WorldId, Demo>> = {};
for (const id of LATE) {
  const late = LEVEL_SOUNDS[id]!, r = await late.recipes();
  packs[`world.${late.world}`] = r.packs.world; packs[`boss.${id}`] = r.packs.boss; packs[`hero.${id}`] = r.packs.hero; Object.assign(loud, r.loud);
  DEMOS[late.world] = ((await import(`../levels/${id}/demo.ts`)) as { demo: Demo }).demo;
}
