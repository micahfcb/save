import type { LevelSound } from "./types.ts";

export const quasar: LevelSound = { world: "orbits", hit: true, sound: () => import("./quasar/sound.ts"), recipes: () => import("./quasar/recipes.ts") };
