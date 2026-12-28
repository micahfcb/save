import type { LevelSound } from "./types.ts";

export const glider: LevelSound = { world: "papersky", hit: true, sound: () => import("./glider/sound.ts"), recipes: () => import("./glider/recipes.ts") };
