/** Finds and loads the boss heroes of a team. The cast draws them like everybody else. How to add one: README.md here. */
import type { BossId, LevelSetup, Tier } from "../../contract.ts";
import { JOINING } from "../../game/heroes.ts";
import { enlist } from "../cast/looks.ts";
import type { HeroFile, HeroLook } from "./types.ts";

export type Star = { id: BossId; look: HeroLook };
const found = import.meta.glob<{ hero: HeroFile }>(["./*.ts", "!./index.ts", "!./types.ts"]);

/** Everybody in the team who was a boss before. */
export function starsOf(setup: LevelSetup): BossId[] { return [...new Set(setup.team ?? [])].filter((k): k is BossId => k !== "lamine" && k !== "sprinkle"); }

/**
 * The boss of this level, who becomes a hero when he is beaten. null: he is in the team already, or he cannot join yet (`JOINING.ready`).
 * The cast loads him together with the level, so his shaders, pictures and shapes are on the graphics card before play. From then on a unit with his id as its `kind` can be drawn in any frame.
 */
export function newcomer(setup: LevelSetup, boss: BossId): BossId | null { return JOINING.ready.includes(boss) && found[`./${boss}.ts`] && !setup.team?.includes(boss) && !setup.joined?.includes(boss) ? boss : null; }

export function loadStars(ids: BossId[], tier: Tier): Promise<Star[]> {
  return Promise.all(ids.map(async (id) => {
    // The ghost stands in for a hero whose file is not written yet.
    const { hero } = await (found[`./${id}.ts`] ?? found["./ghost.ts"])();
    enlist(id, hero.body, hero.colors, hero.turned, hero.faces); return { id, look: await hero.load(tier) };
  }));
}
