import type { LevelSound } from "./types.ts";

export const ramen: LevelSound = { world: "noodlebar", land: "slurp", hit: true, sound: () => import("./ramen/sound.ts"), recipes: () => import("./ramen/recipes.ts") };
