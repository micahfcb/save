import type { LevelSound } from "./types.ts";

export const copycat: LevelSound = { world: "mirrors", land: "poof", hit: true, sound: () => import("./copycat/sound.ts"), recipes: () => import("./copycat/recipes.ts") };
