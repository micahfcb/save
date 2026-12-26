import type { Hint, V3 } from "../../contract.ts";
import type { BossRules, Spot } from "../bosses/boss.ts";
import type { World } from "../world.ts";

/**
 * A small thing of the idea of the boss that is already in the waves, such as a chain to pull or a dark bulb. A level gives it with its waves (`idea` in its table).
 * It keeps its things in `state.idea`: numbers in `x`, places in `parts`, and the picture of the world reads them there. The functions are those of a boss (bosses/boss.ts).
 * A thing has a negative id, -2 for `parts[0]`, -3 for `parts[1]` and so on.
 */
export type WaveIdea = {
  /** A wave begins. Set `w.state.idea` here. */
  start(w: World, wave: number): void;
  /** In each step of a wave. */
  step?(w: World): void;
  /** What a kick, a bomb or a power can aim at now. */
  spots?(w: World): readonly Spot[];
  ball?: BossRules["ball"];
  bomb?: BossRules["bomb"];
  /** What the grab button would pull now. `posOf` and `pull` have to be there then. Nobody can carry it. */
  grab?: BossRules["grab"];
  posOf?(w: World, id: number): V3;
  pull?(w: World, id: number): boolean;
  /** What to do with it now, at most until the player has done it. `first`: before everything but throwing. */
  hint?(w: World): { hint: Hint; at: V3 | null; first?: boolean } | null;
};
/** The things that react now: those of the boss, or in a wave those of the level. */
export const thingsOf = (w: World): WaveIdea | BossRules | null => (w.state.boss ? w.boss : w.state.phase === "wave" ? w.level.idea ?? null : null);
