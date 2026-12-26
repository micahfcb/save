/** Finds what the display has to know about the boss of a level. */
import type { BossId, GameState } from "../../contract.ts";
import { WORLDS } from "../../worlds/index.ts";
import { BOSS_SIGNS } from "./all.ts";
import type { BossSigns, OwnHint } from "./types.ts";

export { BOSS_SIGNS };
type Level = Partial<Pick<GameState, "setup">>;
export const signsOf = (s: Level): BossSigns | undefined => (s.setup ? BOSS_SIGNS[WORLDS[s.setup.world]?.boss as BossId] : undefined);
/** His own words and sign for a hint. */
export const ownHint = (s: Level, hint: string | null): OwnHint | undefined => (hint ? signsOf(s)?.hints[hint] : undefined);
