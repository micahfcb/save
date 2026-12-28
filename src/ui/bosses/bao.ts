import type { Boss } from "../../contract.ts";
import type { BossSigns, OwnHint } from "./types.ts";

/** Bun Bao: the basket with the fish on the vent with the fish, the same with flower and leaf, then the lid on him, and a kick when he floats. */
const get = (sign: string): OwnHint => ({ line: "Grab this basket!", sign, high: 1.9, arrow: `bao-${sign.slice(4)}`, hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["take"] });
const put = (sign: string, n: number): OwnHint => ({ line: "Same picture! Here!", sign, high: 1.5, low: true, arrow: `bao-vent${n}`, hand: "stick", done: ["cover"] });
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);

export const bao: BossSigns = {
  hints: {
    // In the waves.
    vent: { line: "Lift the lid!", sign: "vent", high: 1.5, low: true, arrow: "bao-brass", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["puff"] },
    "get-fish": get("get-fish"), "get-flower": get("get-flower"), "get-leaf": get("get-leaf"),
    "put-fish": put("put-fish", 1), "put-flower": put("put-flower", 2), "put-leaf": put("put-leaf", 3),
    "get-lid": { line: "Now the lid!", sign: "get-lid", high: 1.9, arrow: "bao-lid", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["take"] },
    lid: { line: "Put it on him!", sign: "cover", high: 4.2, arrow: "bao-sits", hand: "stick", done: ["lid"] },
  },
  film: { seconds: 6.5, line: "Steam him up!" },
  marks: { of: 3, at: (b) => 4 - b.x.left },
  deaf: (b) => b.act !== "float" && b.act !== "dizzy",
  seek: (b: Boss) => (LIMP.has(b.act) ? null : b.act === "wind" || b.act === "roll" ? { after: 0.1, hot: true } : b.act === "float" ? { after: 0.3 } : { after: 1.6 }),
  tips: {
    roll: [
      { pic: "marker", line: "Leave the red ground!", sign: "away" },
      { pic: "bao-fish", line: "Match the pictures!", sign: "put-fish" },
      { pic: "bao-lid", line: "Lid on him last!", sign: "cover" },
    ],
  },
  power: "bao-cloud", powerFilm: [],
  pictures: ["bao-fish", "bao-flower", "bao-leaf", "bao-vent1", "bao-vent2", "bao-vent3", "bao-lid", "bao-brass", "bao-sits", "bao-floats", "bao-cloud"],
};
