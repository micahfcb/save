import type { BossSigns } from "./types.ts";

/** Hoopzilla: grab a basketball, wait until he bends down, throw it, and the partner dunks. */
export const hoop: BossSigns = {
  hints: {
    ball: { line: "Grab a basketball!", sign: "ball", high: 2, arrow: "hoop-ball", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["take", "grab"] },
    goldball: { line: "Grab the golden ball!", sign: "gold", high: 2, arrow: "hoop-gold", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["take"] },
    bend: { line: "Wait till he bends!", sign: "bend", high: 5.7, arrow: "hoop-bent", done: ["bend"] },
    dunk: { line: "Throw!", sign: "dunk", high: 5, arrow: "hoop-bent", hand: "grab", done: ["pass"] },
    round: { line: "Fly around him!", sign: "round", high: 1.7, low: true, arrow: "hoop-hand", hand: "stick", done: ["pass"] },
  },
  film: { seconds: 6, line: "Dunk him!" },
  marks: { of: 4, at: (b) => 5 - b.x.left },
  deaf: () => true,
  seek: (b) => (["wind", "throw"].includes(b.act) ? { after: 0.1, hot: true } : ["bend", "bow"].includes(b.act) ? { after: 0.3 } : { after: 1.5 }),
  tips: {
    hoop: [
      { pic: "marker", line: "Leave the red ground!", sign: "away" },
      { pic: "hoop-ball", line: "Grab a basketball!", sign: "ball" },
      { pic: "hoop-bent", line: "Throw when he bends!", sign: "dunk" },
    ],
  },
  power: "hoop-ball",
  pictures: ["hoop-ball", "hoop-gold", "hoop-big", "hoop-bent", "hoop-hand"],
};
