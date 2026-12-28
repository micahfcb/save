/** What the display says and shows about the Swing King and his playground. The pictures without words are in art/swinger.tsx. */
import type { BossSigns } from "./types.ts";

export const swinger: BossSigns = {
  hints: {
    // From behind, while he hangs there. The hand taps only when a kick would count.
    push: { line: "Kick him higher!", sign: "push", high: 5.8, markerAfter: 2.2, arrow: "swing-king", hand: (s) => (s.target !== null && s.target <= -1 ? "action" : null), done: ["push"], lasts: (s) => s.boss?.act === "hang" || s.boss === null },
    behind: { line: "Stand behind him!", sign: "behind", low: true, arrow: "swing-place", hand: "stick", done: ["push"] },
  },
  film: { seconds: 6.4, line: "Kick him higher!" },
  // Only at the end of his way, or tied up, does a kick do anything.
  deaf: (b) => !(b.act === "knot" || (b.act === "hang" && b.x.lit === 1)),
  seek: (b) => (b.act === "look" ? { after: 0.1, hot: true } : b.act === "knot" || b.act === "hang" ? { after: 0.4 } : null),
  tips: {
    sweep: [{ pic: "swing-place", line: "Stand behind him!", sign: "behind" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "swing-king", line: "Kick him higher!", sign: "push" }],
    flop: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "swing-king", line: "Kick him higher!", sign: "push" }],
  },
  power: "swinger-power", powerFilm: ["hero-swinger"],
  pictures: ["swing-king", "swing-tire", "swing-place", "swinger-1", "swinger-dizzy"],
};
