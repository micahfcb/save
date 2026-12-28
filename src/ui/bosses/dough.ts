import type { BossSigns } from "./types.ts";

export const dough: BossSigns = {
  hints: {
    bun: { line: "Kick the donut!", sign: "bun", high: 1.3, hand: "action", done: ["roll"] },
    behind: { line: "Run behind him!", sign: "behind", high: 1, hand: "stick", done: ["roll"] },
    roll: { line: "Kick him in!", sign: "roll", high: 2, hand: "action", done: ["roll"] },
    gate: { line: "Wait for the door!", sign: "gate", high: 2, done: ["open"] },
  },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => !["stand", "ribbon", "dizzy"].includes(b.act),
  seek: (b) => ["rev","dash","aimhop"].includes(b.act) ? { after: 0.1, hot: true } : { after: 1 },
  tips: {
    dash: [{ pic: "marker", line: "Step aside!", sign: "away" }],
    hop: [{ pic: "marker", line: "Jump away!", sign: "away" }],
  },
  power: "dough-power", powerFilm: ["hero-dough"],
  pictures: ["dough-1", "dough-2", "dough-power"],
};
