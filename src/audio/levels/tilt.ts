import type { LevelSound } from "./types.ts";

export const tilt: LevelSound = {
  world: "pinball", land: "lift", hit: true,
  sound: () => import("./tilt/sound.ts"),
  recipes: () => import("./tilt/recipes.ts"),
};
