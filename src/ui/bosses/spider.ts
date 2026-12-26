import type { GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

const kicks = (s: GameState) => (s.target !== null && s.target > 0 ? "action" as const : null);
export const spider: BossSigns = {
  hints: {
    truck: { line: "Drive the truck!", sign: "truck", high: 2.2, low: true, arrow: "spider-arrow", hand: "stick" },
    arrow: { line: "Stand on the arrow!", sign: "arrow", high: 2.2, low: true, arrow: "spider-arrow", hand: "stick", done: ["bonk", "step"] },
    thief: { line: "Get the arrow back!", sign: "thief", high: 2.8, arrow: "spider-arrow", hand: kicks, done: ["back"] },
  },
  film: { seconds: 6, line: "Drive him around!" },
  marks: { of: 4, at: (b) => Math.min(4, 5 - (b.x.left ?? 4)) },
  deaf: (b) => b.act !== "flip" && b.act !== "back" && b.act !== "dizzy",
  seek: (b) => (b.act === "crouch" || b.act === "pounce" ? { after: 0.1, hot: true } : b.act === "back" ? { after: 0.6 } : { after: 1.8 }),
  tips: { pounce: [{ pic: "spider-arrow", line: "Stand on the arrow!", sign: "arrow" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "spider-net", powerFilm: ["spider-net"],
  pictures: ["spider-arrow", "spider-truck", "spider-back", "spider-leg", "bed", "bed-gold", "ball", "crook-sneak"],
};
