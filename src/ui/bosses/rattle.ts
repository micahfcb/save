/** Words and signs of Rattle Shark. The pictures: art/rattle.tsx. */
import type { BossSigns } from "./types.ts";

export const rattle: BossSigns = {
  hints: {
    // In the waves.
    behind: { line: "Stand behind the rattle!", sign: "line", arrow: "marker", hand: "stick", high: 1.6, low: true },
    rattle: { line: "Kick through the hoop!", sign: "roll", arrow: "marker", hand: "action", high: 1.6, low: true },
  },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => b.act !== "stuck" && b.act !== "dizzy",
  seek: (b) => (b.act === "aim" ? { after: 0.1, hot: true } : { after: 1 }),
  tips: { splash: [{ pic: "marker", line: "Line up the rattle!", sign: "line" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "rattle-power", powerFilm: [],
  pictures: ["rattle-1"],
};
