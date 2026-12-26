import type { LevelSound } from "./types.ts";

export const turbo: LevelSound = { world: "racetrack", land: "skid", hit: true, sound: () => import("./turbo/sound.ts"), recipes: () => import("./turbo/recipes.ts") };
