import type { LevelSound } from "./types.ts";

export const zap: LevelSound = { world: "storm", hit: true, sound: () => import("./zap/sound.ts"), recipes: () => import("./zap/recipes.ts") };
