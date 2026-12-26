/** Words and signs of Sir Nugget and his Lunch Box, also of its waves. The pictures: art/nugget.tsx. */
import type { GameState } from "../../contract.ts";
import type { BossSigns, OwnHint } from "./types.ts";

/** In the order of the rules (sim/bosses/nugget-cups.ts). */
export const SHAPES = ["star", "ring", "dino", "flower"] as const;
const canTake = (s: GameState) => (s.grabs === "grab" && (s.grabTarget ?? 0) < -1 ? "grab" as const : "stick" as const), canThrow = (s: GameState) => (s.grabs === "grab" && (s.grabTarget ?? 0) < -1 ? "grab" as const : null);
/** Each sign shows the very shape that lies there, and the very cup with its hole. */
const each = (make: (shape: string) => [string, OwnHint]): Record<string, OwnHint> => Object.fromEntries(SHAPES.map(make));
export const nugget: BossSigns = {
  hints: {
    ...each((s) => [`take-${s}`, { line: "Grab this shape!", sign: `take-${s}`, high: 2.1, arrow: `nugget-${s}`, hand: canTake, done: ["take"] }]),
    ...each((s) => [`into-${s}`, { line: "Throw it in there!", sign: `into-${s}`, high: 3.3, arrow: `cup-${s}`, hand: canThrow, done: ["throw", "fits"] }]),
    // From the second round on the child has to look for it. There is no sign over a cup, and no hand taps.
    which: { line: "Which hole fits?", done: ["throw", "fits"] },
  },
  deaf: (b) => b.act !== "bare" && b.act !== "dizzy",
  seek: (b) => (b.act === "aim" || b.act === "charge" || b.act === "load" ? { after: 0.1, hot: true } : b.act === "bare" ? { after: 0.4 } : { after: 6 }),
  tips: {
    fork: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "cup-star", line: "Feed the right cup!", sign: "into-star" }],
    pea: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "cup-star", line: "Feed the right cup!", sign: "into-star" }],
  },
  power: "nugget-power", powerFilm: ["nugget-power"],
  pictures: [...SHAPES.map((s) => `nugget-${s}`), ...SHAPES.map((s) => `cup-${s}`), "bed", "bed-gold", "hand-open", "nugget-power"],
};
