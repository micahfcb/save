import type { LevelSound } from "./types.ts";

export const drizzle: LevelSound = {
  world: "cloudworks", land: "fade", hit: true,
  sound: () => import("./drizzle/sound.ts"),
  recipes: () => import("./drizzle/recipes.ts"),
};
