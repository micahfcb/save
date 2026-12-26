import type { LevelSound } from "./types.ts";

export const splash: LevelSound = { world: "pool", hit: true, sound: () => import("./splash/sound.ts"), recipes: () => import("./splash/recipes.ts") };
