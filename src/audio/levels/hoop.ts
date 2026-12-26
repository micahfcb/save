import type { LevelSound } from "./types.ts";

export const hoop: LevelSound = { world: "court", hit: true, sound: () => import("./hoop/sound.ts"), recipes: () => import("./hoop/recipes.ts") };
