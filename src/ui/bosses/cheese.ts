/** Words and signs of the Big Cheese. The pictures: art/cheese.tsx. */
import type { BossSigns } from "./types.ts";

export const cheese: BossSigns = {
  hints: {
    // Stand where the ball comes down.
    catch: { line: "Stand in the ring!", sign: "catch", high: 2, arrow: "cheese-ball", hand: "stick", done: ["catch", "pick"] },
    // It lies on the snow. In the waves too.
    fetch: { line: "Get the ball!", sign: "fetch", high: 2, arrow: "cheese-ball", hand: "stick", done: ["catch", "pick"] },
    run: { line: "Run to the gold!", sign: "run", high: 2, arrow: "cheese-ball", hand: "stick", done: ["touchdown"] },
  },
  marks: { of: 4, at: (b) => Math.min(4, 5 - (b.x.left ?? 4)) },
  // Kicks do nothing to his soft belly.
  deaf: (b) => b.act !== "dizzy",
  seek: (b) => (["shove", "leap"].includes(b.act) ? { after: 0.1, hot: true } : b.act === "dizzy" ? { after: 0.4 } : null),
  tips: { cheese: [{ pic: "cheese-ball", line: "Get the ball!", sign: "fetch" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "cheese-power", powerFilm: [],
  pictures: ["cheese-ball", "cheese-biscuit"],
};
