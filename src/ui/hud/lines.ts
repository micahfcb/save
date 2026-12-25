/** Which hint is written and spoken, and when. The rules change their hint with every situation, some for a blink. Nobody can read that, so the words are calmer than the hand and the signs. */
import type { GameState, Phase } from "../../contract.ts";
export type Lines = {
  /** `line`: what the rules ask for now. `urgent`: worth to say at once, and sooner again. Returns the line to show, and whether it has just begun. */
  /** `now`: what stood there before is wrong from this frame on, so it goes at once, and this line takes its place unless it rests. */
  next(dt: number, line: string | null, urgent: boolean, now?: boolean): { text: string | null; begins: boolean };
  /** This line may come again at once: the player has just seen why it matters. */
  again(line: string): void;
  /** The player has done it, so this line goes. */
  done(line: string): void;
  /** This line is wrong from now on, so it goes in this frame. Returns true when it stood there, so its voice has to end too. */
  cut(line: string): boolean;
  /** The line ends here. Returns true when there was one, so its voice has to end too. */
  stop(): boolean;
};
/** The end of a wave or of the level belongs to the "sorry" and to the music. No hint is shown or spoken over it. */
export const quiet = (phase: Phase): boolean => phase === "release" || phase === "won" || phase === "lost";
/** The boss is in jail, or the fight is won or lost. From this frame on no hint, sign, arrow, film or word of the fight may stand there: beside the win it would read like a loss. */
export const fought = (s: Pick<GameState, "phase" | "boss">): boolean => s.phase === "won" || s.phase === "lost" || (s.phase === "boss" && s.boss?.act === "jailed");
/** Seconds: a line stands at least so long, was asked for so long before, and rests so long until it comes again. */
export const LEAST = 0.9, /** Whoever has not done it by then knows the words. The hand and the signs stay. */ LONGEST = 4.5, SETTLED = 0.35, REST = 8;
const TAIL = 0.35, SOON = 0.1, REST_URGENT = 4;
/** An urgent line may take the place of another one after this time. "Hold" must not stand there when it is time to let go. */
export const CUT = 0.5;

export function createLines(): Lines {
  let time = 0, asked: string | null = null, since = 0, shown: string | null = null, left = 0, stood = 0, over = false;
  const ended = new Map<string, number>();
  return {
    again(line) { ended.delete(line); },
    done(line) { if (shown === line) { over = true; left = Math.min(left, SOON); } else ended.set(line, time); },
    cut(line) { const was = shown === line; ended.set(line, time); if (was) shown = null; return was; },
    stop() { const was = shown !== null; if (was) ended.set(shown!, time); shown = asked = null; since = 0; return was; },
    next(dt, line, urgent, now = false) {
      time += dt; left -= dt; stood += dt;
      if (line !== asked) { asked = line; since = 0; } else since += dt;
      if (shown !== null && line === shown && !over && stood < LONGEST) left = Math.max(left, TAIL);
      if (shown !== null && (left <= 0 || (now && line !== null && line !== shown) || (urgent && line !== null && line !== shown && since >= SOON && stood >= CUT))) { ended.set(shown, time); shown = null; }
      if (shown !== null || line === null || since < (now ? 0 : urgent ? SOON : SETTLED) || time - (ended.get(line) ?? -Infinity) < (urgent ? REST_URGENT : REST)) return { text: shown, begins: false };
      shown = line; left = LEAST; stood = 0; over = false;
      return { text: shown, begins: true };
    },
  };
}
