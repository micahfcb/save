/** Words and signs of Digger Dan. The pictures: art/digger.tsx. */
import type { Boss, GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

/** Only then a ball does something to him. */
const NOW = new Set(["held", "dizzy"]);
/** The ball or the bomb would go to a pedal now. */
const aimed = (s: GameState) => (s.target !== null && s.target <= -3 ? "action" : null);
export const digger: BossSigns = {
  hints: {
    under: { line: "Go under the magnet!", sign: "under", high: 2.2, low: true, arrow: "digger-magnet", hand: "stick", done: ["feel"] },
    pedal: { line: "Press the pedal!", sign: "pedal", high: 2.6, arrow: "digger-pedal", hand: aimed, done: ["press"] },
    // The same in the waves: there the magnet comes down on a crook.
    trap: { line: "Press the pedal!", sign: "trap", high: 2.6, arrow: "digger-pedal", hand: aimed, done: ["press"] },
    hat: { line: "Pull off his hat!", sign: "hat", high: 3.9, arrow: "digger-2", hand: (s) => (s.grabs === "grab" ? "grab" : null), done: ["hat"] },
  },
  film: { seconds: 6, line: "Drop the magnet!" },
  // While the magnet waits over him the attack button is for the pedal.
  deaf: (b: Boss) => !NOW.has(b.act) && b.parts?.[0].act !== "feel",
  seek: (b) => (b.act === "scoop" || b.act === "dump" ? { after: 0.1, hot: true } : { after: 1.6 }),
  tips: {
    scoop: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "digger-magnet", line: "Go under the magnet!", sign: "under" }],
    sand: [{ pic: "digger-magnet", line: "Go under the magnet!", sign: "under" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "digger-scoop", powerFilm: ["digger-hump"],
  pictures: ["digger-magnet", "digger-pedal", "digger-pressed", "digger-spot", "digger-hang", "digger-hat", "hand-open", "bed", "bed-gold", "ball", "lamine", "crook-sneak"],
};
