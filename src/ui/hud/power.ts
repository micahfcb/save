/** The first power of a boss who became a hero, and the first tap on a portrait: which of them the hand shows now. The power comes first, and only one of them at a time. */
import type { GameState } from "../../contract.ts";
/** Seconds of a wave until the hand taps a new power while nobody is in its reach. */
export const CALLS = 1;
/** From this wave on the hand may tap a portrait. */
export const PICKS = 2;

/** `known`: has this player ever used a power? The button pulses while this is true. */
export const isNew = (s: GameState, known: boolean | undefined): boolean => s.phase === "wave" && s.button === "power" && known === false && (s.powerBack ?? 1) >= 1;
/** The hand taps the attack button: as soon as the power would reach somebody, and else after a moment in which nothing else has to be said. `film`: a story is showing. */
export function powerNext(s: GameState, known: boolean | undefined, film: boolean): GameState {
  if (!isNew(s, known) || s.grabs !== "none" || (s.hint !== null && s.hint !== "move" && s.hint !== "kick" && !(s.hint === "swap" && !s.hintAt))) return s;
  if (s.target === null && (s.phaseT < CALLS || s.hint === "move" || film)) return s;
  return { ...s, hint: "kick", hintAt: null };
}
/** May the hand tap a portrait now? A new power is learned before that. */
export const mayPick = (s: GameState, known: boolean | undefined): boolean => s.phase === "wave" && s.wave >= PICKS && !s.hint && s.grabs === "none" && !(s.button === "power" && known === false);
