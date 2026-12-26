import type { GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

/** The key hangs before his hands now. The two little alarm clocks have -2 and -3, his own key -2. */
const reach = (s: GameState) => ((s.grabTarget ?? 0) < -1 ? "grab" : null), out = (s: GameState) => (s.boss?.x.tugs ?? 0) / 3;
export const clock: BossSigns = {
  hints: {
    still: { line: "Stop! Stand still!", sign: "still", high: 3.4, arrow: "clock-ring", done: ["calm"] },
    key: { line: "Run to his key!", sign: "key", high: 2, arrow: "clock-key", hand: "stick", part: out, done: ["tug"] },
    tug: { line: "Pull the key!", sign: "tug", high: 3.9, arrow: "clock-key", hand: reach, part: out, done: ["tug"] },
    alarm: { line: "Pull its key!", sign: "alarm", high: 2, arrow: "clock-alarm", hand: (s) => reach(s) ?? "stick", done: ["alarm"] },
  },
  film: { seconds: 6, line: "He looks? Stand still!" },
  deaf: (b) => b.act !== "woozy",
  seek: (b) => (b.act === "ring" || b.act === "peek" ? { after: 0.1, hot: true } : b.act === "woozy" ? { after: 0.1 } : { after: 1.2 }),
  tips: { cog: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "clock-nap", line: "He sleeps? Run!", sign: "key" }, { pic: "clock-ring", line: "He looks? Stand still!", sign: "still" }] },
  power: "clock-power",
  pictures: ["clock-nap", "clock-ring", "clock-back", "clock-key", "clock-alarm", "bed", "bed-gold", "hand", "hand-open", "beads-off", "beads-on", "clock-1", "clock-2", "clock-dizzy", "lamine", "crook-sneak", "star-on"],
};
