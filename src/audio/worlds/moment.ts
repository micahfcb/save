import type { GameEvent, GameState } from "../../contract.ts";

/** So young is what happened in this frame, also on a slow tablet. */
export const NOW = 0.08;
export const just = (s: GameState, act: "dizzy" | "squashed" | "turned") => s.units.filter((u) => u.act === act && u.t < NOW);
/** One pull or one poke can hit many, all in the same moment. One of them speaks for all, and this event is not his. */
export const inCrowd = (e: GameEvent, s: GameState) => (e.type === "dizzy" || e.type === "squashed") && e.unit >= 0 && just(s, e.type).some((u) => u.id < e.unit);
