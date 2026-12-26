import type { LevelSound } from "./types.ts";

export const lacabaca: LevelSound = { world: "songland", land: "drop", sound: () => import("./lacabaca/sound.ts"), recipes: () => import("./lacabaca/recipes.ts") };
