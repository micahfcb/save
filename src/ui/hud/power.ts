/** The first power of a boss who became a hero, and the first tap on a portrait: which of them the hand shows now. The power comes first, and only one of them at a time. */
import type { GameState } from "../../contract.ts";
/** Seconds of a wave until an arrow shows the way to somebody for the new power. */
export const CALLS = 1;
/** From this wave on the hand may tap a portrait. */
export const PICKS = 2;

/** `known`: has this player ever used a power? The button pulses while this is true. */
export const isNew = (s: GameState, known: boolean | undefined): boolean => s.phase === "wave" && s.button === "power" && known === false && (s.powerBack ?? 1) >= 1;
/** The hand taps the attack button only while the power would reach somebody. With nobody there a press just juggles the ball, and that would teach the wrong thing. */
export function powerNext(s: GameState, known: boolean | undefined): GameState {
  if (!isNew(s, known) || s.target === null || s.grabs !== "none" || (s.hint !== null && s.hint !== "move" && s.hint !== "kick" && !(s.hint === "swap" && !s.hintAt))) return s;
  return { ...s, hint: "kick", hintAt: null };
}
/** Nobody is in reach of the new power, and nothing else has to be said: then an arrow leads to the nearest crook. `film`: a story is showing. */
export const seeks = (s: GameState, known: boolean | undefined, film: boolean): boolean =>
  isNew(s, known) && s.target === null && s.phaseT >= CALLS && !film && s.grabs === "none" && (s.hint === null || (s.hint === "move" && !s.hintAt));
/** So many seconds the hand calls for a new power in each level. Then hand, glow and arrow are quiet, whether he has used the power or not. Until then the glow stays on, also while nobody is in reach. */
export const CALLED = 20;
/** Counts them. After that he is taken for somebody who knows it, until the next level. */
export class Calls {
  private game: GameState | null = null;
  private t = 0;
  private last = 0;
  /** `game`: a new one is a new try. */
  known(game: GameState | null, known: boolean | undefined): boolean | undefined {
    if (game !== this.game) { this.game = game; this.t = this.last = 0; }
    return this.t >= CALLED ? true : known;
  }
  /** Called in each frame in which the hand shows, with the time of the game. */
  count(time: number): void { this.t += Math.min(0.1, Math.max(0, time - this.last)); this.last = time; }
}
/** May the hand tap a portrait now? A new power is learned before that. */
export const mayPick = (s: GameState, known: boolean | undefined): boolean => s.phase === "wave" && s.wave >= PICKS && !s.hint && s.grabs === "none" && !(s.button === "power" && known === false);
