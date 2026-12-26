import type { LevelSound } from "./types.ts";

export const blackhole: LevelSound = { world: "space", land: "heap", sound: () => import("./blackhole/sound.ts"), recipes: () => import("./blackhole/recipes.ts") };
