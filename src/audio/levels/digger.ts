import type { LevelSound } from "./types.ts";

export const digger: LevelSound = { world: "building", land: "lift", hit: true, sound: () => import("./digger/sound.ts"), recipes: () => import("./digger/recipes.ts") };
