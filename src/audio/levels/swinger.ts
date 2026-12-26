import type { LevelSound } from "./types.ts";

export const swinger: LevelSound = { world: "playground", land: "land", hit: true, sound: () => import("./swinger/sound.ts"), recipes: () => import("./swinger/recipes.ts") };
