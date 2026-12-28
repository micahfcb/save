import type { LevelSound } from "./types.ts";

export const printer: LevelSound = { world: "printlab", land: "stand", hit: true, sound: () => import("./printer/sound.ts"), recipes: () => import("./printer/recipes.ts") };
