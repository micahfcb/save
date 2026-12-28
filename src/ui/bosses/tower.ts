/** Words and signs of the Block Boss. The pictures: art/tower.tsx. */
import type { Boss, GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

const aimed = (s: GameState) => (s.target !== null && s.target <= -1 ? "action" : null);
/** Then a ball does nothing at all to him. */
const DEAF = new Set(["enter", "slam", "lie", "up", "sink", "mend", "hurt"]);
export const tower: BossSigns = {
  hints: {
    // In the waves: the little tower falls away from whoever kicks it.
    stack: { line: "Kick the tower over!", sign: "stack", high: 2.6, hand: aimed, done: ["tick"] },
    side: { line: "Go to the gold!", sign: "side", high: 1, low: true, arrow: "tower-gold", hand: "stick", done: ["out"] },
    loose: { line: "Kick the block out!", sign: "loose", high: 2.2, hand: aimed, done: ["out"] },
    head: { line: "Kick his head!", sign: "head", high: 2.9, arrow: "tower-1", hand: aimed, done: ["hurt"] },
  },
  film: { seconds: 6, line: "Kick the gold block!" },
  deaf: (b: Boss) => DEAF.has(b.act),
  seek: (b) => (b.act === "tip" || b.act === "hop" ? { after: 0.3, hot: true } : { after: 1.4 }),
  tips: { slam: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "tower-gold", line: "Kick the gold block!", sign: "loose" }] },
  power: "tower-power", powerFilm: [],
  pictures: ["tower-top", "tower-gold", "tower-low", "tower-head", "tower-stack", "bed", "bed-gold", "ball", "lamine", "crook-sneak"],
};
