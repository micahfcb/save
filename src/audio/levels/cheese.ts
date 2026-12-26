import type { LevelSound } from "./types.ts";

export const cheese: LevelSound = { world: "snowbowl", land: "belly", hit: true, sound: () => import("./cheese/sound.ts"), recipes: () => import("./cheese/recipes.ts") };
