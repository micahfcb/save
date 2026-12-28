/**
 * What the display has to know about one boss and his world. The first nine are written into the display itself. Every boss after them has a file `src/ui/bosses/<boss>.ts`
 * with `export const <boss>: BossSigns`, and his pictures without words in `art/<boss>.tsx`. Pure data and small functions: no JSX and no page here, because the tests read it too.
 */
import type { Boss, GameState } from "../../contract.ts";
import type { Tip } from "../words.ts";

export type OwnHint = {
  /** At most four words. It is written and spoken. */
  line: string;
  /** Name of a small story in `art/<boss>.tsx` (`signs`). It hangs over `hintAt` on a golden dish. Without one a plain arrow points there. */
  sign?: string;
  /** Delay the pointer when choosing between two visible objects is the puzzle. */
  markerAfter?: number;
  /** How high above the ground the sign points, in metres. 3 when it is not given. */
  high?: number;
  /** What the hand does: "stick" drags, "action" taps the attack button, "grab" and "swap" tap theirs, "hold" holds the grab button. "lift" releases it. A function can wait until a press would count, such as `(s) => (s.prop ? "action" : null)`. */
  hand?: Hand | ((s: GameState) => Hand | null);
  /** The picture in the arrow at the edge while `hintAt` is out of view. Without one there is no arrow. */
  arrow?: string;
  /** `hintAt` lies flat on the ground. */
  low?: true;
  /** Only a ball will do. Whoever holds the bomb is asked to switch first. */
  ball?: true;
  /** 0 to 1: how much of it is done, for the row of beads (`Beads` in the art). */
  part?(s: GameState): number;
  /** Events (`type`, or `what` of an event "boss") that mean: he has done it. Then the words go. */
  done?: string[];
  /** A danger on the ground does not take this sign away, as long as this is true: what he does is still the thing to do. */
  lasts?(s: GameState): boolean;
};
export type Hand = "stick" | "action" | "grab" | "hold" | "lift" | "swap";
export type BossSigns = {
  /** The same action for every hero during a minigame. Undefined restores each hero’s usual button. */
  actionIcon?(b: Boss): string | undefined;
  /** The hints of his rules (`BossRules.hint`, `WaveIdea.hint`) that are not in the display already, by their name. An own one goes before a shared one with the same name. */
  hints: Record<string, OwnHint>;
  /** The film at the start of the fight, from `film` in the art: so many seconds, and its words. After a loss it does not come again. */
  film?: { seconds: number; line: string };
  /** The marks beside his face: how many (2 to 4), and which one is played now, from 1 on. Three, by his stage, when it is not given. */
  marks?: { of: number; at(b: Boss): number };
  /** True while a ball or a bomb does nothing to him at all, so the attack button does not invite anybody. */
  deaf?(b: Boss): boolean;
  /** Shows an arrow with his face when he is out of view for `after` seconds. `hot`: he attacks. null: not now. When he is dizzy the arrow comes anyway. */
  seek?(b: Boss): { after: number; hot?: boolean } | null;
  /** What to try after a loss, by the name that his rules gave to `hitHero`. The next loss of the same kind shows the next one. `sign`: a story in the art, or a shared one such as "away". */
  tips?: Record<string, Tip[]>;
  /** The picture on the attack button of the hero, in `public/pictures/ui`. */
  power?: string;
  /** Other pictures of the film of his power (`power` in the art), in the same folder. The page of the team needs them. */
  powerFilm?: string[];
  /** Everything else that the art shows, in `public/pictures/ui` or `cast`. It is loaded with the level. */
  pictures: string[];
};
