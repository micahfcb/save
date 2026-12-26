import type { LevelSound } from "./types.ts";

export const nugget: LevelSound = { world: "lunchbox", land: "crack", hit: true, sound: () => import("./nugget/sound.ts"), recipes: () => import("./nugget/recipes.ts") };
