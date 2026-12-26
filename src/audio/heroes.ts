import type { BossId, GameState, StarKind } from "../contract.ts";
import { JOINING } from "../game/heroes.ts";
import { LEVEL_SOUNDS } from "./levels/all.ts";
import type { PackId } from "./sounds/packs.ts";

/**
 * Bosses who joined the team. `land`: the act of his shot (GameState.powers) in which it arrives, also when nobody is there. `hit`: he has a sound for whom he reaches.
 * A boss without a line here is silent as a hero, and nothing breaks.
 */
export const HEROES: Partial<Record<BossId, { pack: PackId; land?: string; hit?: true }>> = {
  ghost: { pack: "hero.ghost", land: "boo" },
  word: { pack: "hero.word", land: "burst", hit: true },
  pitch: { pack: "hero.pitch", hit: true },
  robot: { pack: "hero.robot", land: "splash" },
  sock: { pack: "hero.sock", hit: true },
  octopus: { pack: "hero.octopus", hit: true },
  vacuum: { pack: "hero.vacuum", hit: true },
  dragon: { pack: "hero.dragon", hit: true },
  scribble: { pack: "hero.scribble", hit: true },
  ...Object.fromEntries((Object.keys(LEVEL_SOUNDS) as BossId[]).map((id) => [id, { pack: `hero.${id}` as const, land: LEVEL_SOUNDS[id]!.land, hit: LEVEL_SOUNDS[id]!.hit }])),
};
/** The packs of these heroes. The children are always there. */
export const packsOf = (team: readonly StarKind[] = []): PackId[] => team.flatMap((k) => HEROES[k as BossId]?.pack ?? []);

/**
 * After the win the boss becomes a hero in the picture (src/scene/joining.ts). Seconds since `won` at which one hears it: the puff, the leap with a whirl, the landing.
 * A copy of `JOIN` there, because the sound must not load the whole picture. A test compares the two.
 */
export const JOIN_AT = { puff: 1.15, leap: 1.4, land: 2.05 };
/** Does the boss of this level come out as a hero now? The same rule as `newcomer` in src/scene/heroes. */
export const joins = (s: GameState): boolean => !!s.boss && JOINING.ready.includes(s.boss.id) && !s.setup.team?.includes(s.boss.id) && !s.setup.joined?.includes(s.boss.id);

/** The page of the team: somebody joins after his level, is chosen for the team, or is sent back to the shelf. */
export type TeamSound = `${"join" | "pick" | "drop"}:${StarKind}`;
export const isTeam = (s: string): s is TeamSound => s.includes(":");
