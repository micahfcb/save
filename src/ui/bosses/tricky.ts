/** Words and signs of Tricky Tops. The pictures: art/tricky.tsx. */
import type { BossSigns } from "./types.ts";

export const tricky: BossSigns = {
  hints: {
    // In the waves: whoever runs after the hero runs into the pillows.
    heap: { line: "Fly over the pillows!", sign: "heap", high: 1.6, arrow: "tricky-heap", hand: "stick", done: ["caught"] },
    red: { line: "Take the red pillow!", sign: "red", high: 1.7, arrow: "tricky-red", hand: "stick", done: ["red"] },
    // Where the ring of stitches lies.
    stand: { line: "Stand before the pillows!", sign: "stand", high: 2, arrow: "tricky-heap", hand: "stick", done: ["scrape"] },
    aside: { line: "Step aside!", sign: "aside", high: 2.6, hand: "stick", done: ["charge"], lasts: (s) => s.boss?.act === "scrape" },
    fluff: { line: "Kick the flat pillows!", sign: "fluff", high: 1.4, arrow: "tricky-flat", hand: "action", done: ["puff"] },
  },
  marks: { of: 3, at: (b) => b.stage },
  // Kicks at him do nothing, but a flat heap waits for one.
  deaf: (b) => b.act !== "stuck" && b.act !== "dizzy" && !b.parts?.some((p) => p.act === "limp"),
  seek: (b) => (["scrape", "charge", "flop"].includes(b.act) ? { after: 0.1, hot: true } : b.act === "stuck" || b.act === "dizzy" ? { after: 0.3 } : { after: 1.5 }),
  tips: {
    charge: [{ pic: "tricky-red", line: "Step aside!", sign: "aside" }, { pic: "tricky-heap", line: "Stand before the pillows!", sign: "stand" }],
    flop: [{ pic: "tricky-red", line: "Take the red pillow!", sign: "red" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "tricky-power", powerFilm: ["tricky-run"],
  pictures: ["tricky-red", "tricky-heap", "tricky-flat", "tricky-run"],
};
