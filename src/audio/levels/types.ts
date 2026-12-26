import type { WorldId } from "../../contract.ts";
import type { BossSound, WorldSound } from "../kinds.ts";
import type { Recipe } from "../render/recipe.ts";

/** Who plays, and what is heard at which event. */
export type LateSound = { world: WorldSound; boss: BossSound };
/** How everything is made. `loud`: the loudness of each take at full level, written by lab/measure.ts. */
export type LateRecipes = { packs: Record<"world" | "boss" | "hero", Recipe[]>; loud: Record<string, number[]> };
/**
 * The levels from 10 on. Each one is a file levels/<boss>.ts with an entry like this, and a folder levels/<boss>/ with everything else. all.ts lists them (`npm run register`).
 * The folder is loaded only when somebody opens that level, or has its boss in the team, so more levels do not make the first download larger.
 * `land` and `hit` are explained in ../heroes.ts. Only the worker asks for `recipes`.
 */
export type LevelSound = { world: WorldId; land?: string; hit?: true; sound(): Promise<LateSound>; recipes(): Promise<LateRecipes> };
