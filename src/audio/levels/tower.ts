import type { LevelSound } from "./types.ts";

export const tower: LevelSound = { world: "blocks", land: "lie", hit: true, sound: () => import("./tower/sound.ts"), recipes: () => import("./tower/recipes.ts") };
