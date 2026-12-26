import type { LevelSound } from "./types.ts";

export const plop: LevelSound = { world: "bathroom", hit: true, sound: () => import("./plop/sound.ts"), recipes: () => import("./plop/recipes.ts") };
