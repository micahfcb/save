import type { LevelSound } from "./types.ts";

export const gift: LevelSound = { world: "snowglobe", land: "burst", hit: true, sound: () => import("./gift/sound.ts"), recipes: () => import("./gift/recipes.ts") };
