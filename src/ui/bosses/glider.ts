import type { BossSigns } from "./types.ts";

/** In the waves there is no boss, and the same sign stands at the fan. */
export const glider: BossSigns = {
  hints: {
    fan: { line: "Turn the fan!", sign: "fan", high: 4.5, arrow: "glider-fan", done: ["aimed"] },
    wind: { line: "Here he comes!", sign: "wind", high: 4.9, arrow: "glider-board", done: ["stuck"] },
  },
  film: { seconds: 6, line: "Turn the fan!" },
  marks: { of: 3, at: (b) => Math.min(3, 4 - (b.x.left ?? 3)) },
  deaf: (b) => b.act !== "stuck" && b.act !== "dizzy",
  tips: { swoop: [{ pic: "glider-fan", line: "Turn the fan!", sign: "fan" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "glider-squad", powerFilm: ["glider-squad"],
  pictures: ["bed", "glider-fan", "glider-board", "glider-plane", "glider-stuck", "ball"],
};
