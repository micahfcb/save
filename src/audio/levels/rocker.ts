import type { LevelSound } from "./types.ts";

export const rocker: LevelSound = { world: "stage", land: "heap", hit: true, sound: () => import("./rocker/sound.ts"), recipes: () => import("./rocker/recipes.ts") };
