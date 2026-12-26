import type { LevelSound } from "./types.ts";

export const clock: LevelSound = { world: "clockwork", land: "ring", hit: true, sound: () => import("./clock/sound.ts"), recipes: () => import("./clock/recipes.ts") };
