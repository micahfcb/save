/** Words and signs of Inky Loop. The pictures: art/inky.tsx. */
import type { BossSigns } from "./types.ts";

export const inky: BossSigns = {
  hints: {
    // In the waves.
    dot: { line: "Touch the glowing dot!", sign: "lead", high: 1.6, low: true, arrow: "marker", hand: "stick", done: ["dot", "shape"] },
  },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => b.act !== "stuck" && b.act !== "dizzy",
  seek: (b) => (b.act === "strike" ? { after: 0.1, hot: true } : { after: 1 }),
  tips: { stomp: [{ pic: "marker", line: "Join the glowing dots!", sign: "lead" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "inky-power", powerFilm: [],
  pictures: ["inky-1"],
};
