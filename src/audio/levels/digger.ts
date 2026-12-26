import type { LevelSound } from "./types.ts";

export const digger: LevelSound = { world: "building", hit: true, sound: () => import("./digger/sound.ts"), recipes: () => import("./digger/recipes.ts") };
