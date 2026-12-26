import type { GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

const carries = (s: GameState) => s.spark?.unit === s.active;
export const zap: BossSigns = {
  hints: {
    plate: { line: "Step on the bolt!", sign: "plate", high: 2.4, low: true, arrow: "zap-plate", hand: "stick", done: ["spark"] },
    spark: { line: "Let him catch you!", sign: "spark", high: 3, arrow: "zap-1", done: ["tag"] },
    bulb: { line: "Run to the bulb!", sign: "bulb", high: 4.4, arrow: "zap-bulb", hand: "stick", done: ["ouch"], lasts: carries },
    pass: { line: "Switch! Pass the spark!", sign: "pass", high: 2.6, arrow: "sprinkle", hand: "swap", lasts: carries },
  },
  film: { seconds: 6, line: "Light the bulbs!" },
  deaf: (b) => b.act !== "empty" && b.act !== "dizzy",
  seek: (b) => (b.act === "ready" || b.act === "tag" || b.act === "empty" ? { after: 0.4 } : { after: 1.8 }),
  tips: { bolt: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "zap-bulb", line: "Light all the bulbs!", sign: "bulb" }] },
  power: "zap-chain", powerFilm: ["zap-chain"],
  pictures: ["zap-bulb", "zap-lit", "zap-spark", "zap-plate", "bed", "bed-gold", "ball", "sprinkle", "lamine"],
};
