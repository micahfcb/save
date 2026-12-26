import type { LevelSound } from "./types.ts";

export const crest: LevelSound = { world: "tapestry", land: "poof", hit: true, sound: () => import("./crest/sound.ts"), recipes: () => import("./crest/recipes.ts") };
