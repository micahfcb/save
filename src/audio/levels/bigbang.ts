import type { LevelSound } from "./types.ts";

export const bigbang: LevelSound = { world: "bang", land: "bang", hit: true, sound: () => import("./bigbang/sound.ts"), recipes: () => import("./bigbang/recipes.ts") };
