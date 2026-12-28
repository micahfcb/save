import type { BossSigns } from "./types.ts";
import { KNOT } from "../../sim/blaze/hose.ts";

/** Pick up the coupling, connect it to the awake hydrant and aim the spray. */
export const blaze: BossSigns = {
  hints: {
    hose: { line: "Grab the hose!", sign: "hose", high: 1.8, low: true, arrow: "blaze-hose", hand: (s) => s.grabs === "grab" ? "grab" : "stick", done: ["hose"] },
    tap: { line: "Connect the hose!", sign: "tap", high: 2.3, low: true, arrow: "blaze-tap", hand: "stick", done: ["short", "lock"] },
    nearTap: { line: "Try the closer hydrant!", sign: "tap", high: 2.3, low: true, arrow: "blaze-tap", hand: "stick", done: ["lock"] },
    knot: { line: "Kick the knot!", sign: "knot", high: 2, low: true, arrow: "blaze-knot", ball: true, hand: (s) => s.target === KNOT ? "action" : "stick", done: ["unknot"] },
    spray: { line: "Spray the flame!", sign: "spray", high: 3.1, arrow: "blaze-1", hand: "stick", done: ["out", "dry"] },
    wash: { line: "Spray the crooks!", sign: "wash", high: 2.8, arrow: "crook-sneak", hand: "stick", done: ["dizzy", "dry"] },
  },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => b.parts?.[5]?.act !== "swell",
  seek: (b) => b.act === "strike" ? { after: 0.1, hot: true } : { after: 1 },
  tips: {
    wax: [
      { pic: "blaze-tap", line: "Connect the hose!", sign: "tap" },
      { pic: "marker", line: "Leave the red ground!", sign: "away" },
      { pic: "blaze-power", line: "Spray the flame!", sign: "spray" },
    ],
  },
  power: "blaze-power",
  pictures: ["blaze-1", "blaze-tap", "blaze-hose", "blaze-knot", "blaze-power", "crook-sneak", "bed", "bed-gold", "ball", "hand"],
};
