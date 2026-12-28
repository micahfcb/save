/** What the display says and shows about Zorp and his planet lamps. The pictures without words are in art/zorp.tsx. */
import type { BossSigns } from "./types.ts";

export const zorp: BossSigns = {
  hints: {
    lever: { line: "Pull the lever!", sign: "lever", high: 2.9, arrow: "zorp-lever", hand: (s) => (s.boss?.act === "bask" ? (s.grabs === "grab" ? "grab" : "stick") : null), done: ["lever"], lasts: (s) => s.boss?.act === "bask" },
    boots: { line: "Kick his boots off!", sign: "boots", high: 3.6, arrow: "zorp-boots", hand: (s) => (s.target !== null && s.target <= -1 ? "action" : null), done: ["boots"], lasts: () => true },
    // In the waves.
    rug: { line: "Pull the lever!", sign: "rug", high: 2.9, arrow: "zorp-lever", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["rug"] },
  },
  film: { seconds: 5.4, line: "Pull the lever!" },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => !(b.act === "stun" || (b.act === "bask" && b.x.boots > 0)),
  seek: (b) => (b.act === "crouch" || b.act === "coil" ? { after: 0.1, hot: true } : b.act === "stun" ? { after: 0.4 } : { after: 1.4 }),
  tips: {
    thud: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }],
    hops: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "zorp-power",
  pictures: ["zorp-lever", "zorp-pulled", "zorp-lamp", "zorp-him", "zorp-up", "zorp-heavy", "zorp-boots"],
};
