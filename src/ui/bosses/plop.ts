import type { BossSigns } from "./types.ts";

/** King Plop: lure him over a drain, pull its chain, kick the crown that looks out. */
export const plop: BossSigns = {
  hints: {
    bath: { line: "Fly to the drain!", sign: "bath", high: 1.7, low: true, arrow: "plop-drain", hand: "stick", done: ["slip", "bath"], lasts: (s) => s.boss?.act === "crouch" },
    chain: { line: "Pull the chain!", sign: "chain", high: 3.9, arrow: "plop-chain", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["flush", "grab"] },
    plug: { line: "Kick the plug out!", sign: "plug", high: 2.6, arrow: "plop-plug", hand: (s) => ((s.target ?? 0) < -1 ? "action" : "stick"), done: ["unplug"] },
    paper: { line: "Pull the paper!", sign: "paper", high: 1.7, arrow: "plop-paper", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["tear"] },
  },
  film: { seconds: 6, line: "Fly to the drain!" },
  marks: { of: 4, at: (b) => 5 - b.x.left },
  deaf: (b) => b.act !== "corked" && !b.parts?.some((p) => p.id.startsWith("plug") && p.act === "in"),
  seek: (b) => (["crouch", "leap"].includes(b.act) ? { after: 0.1, hot: true } : ["corked", "bath", "clog"].includes(b.act) ? { after: 0.4 } : { after: 1.5 }),
  tips: {
    plop: [
      { pic: "plop-drain", line: "Wait over the drain!", sign: "bath" },
      { pic: "plop-chain", line: "Pull the chain!", sign: "chain" },
      { pic: "marker", line: "Leave the red ground!", sign: "away" },
    ],
  },
  power: "plop-slide",
  pictures: ["plop-drain", "plop-chain", "plop-plug", "plop-paper"],
};
