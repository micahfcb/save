import type { LevelSound } from "./types.ts";

export const spider: LevelSound = { world: "bedroom", land: "bundle", sound: () => import("./spider/sound.ts"), recipes: () => import("./spider/recipes.ts") };
