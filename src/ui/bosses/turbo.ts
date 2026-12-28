/** What the display says and shows about Turbo and his race track. The pictures without words are in art/turbo.tsx. */
import type { BossSigns } from "./types.ts";

export const turbo: BossSigns = {
  hints: {
    flip: { line: "Kick the arrow!", sign: "flip", high: 2.1, arrow: "race-blade", hand: (s) => (s.target !== null && s.target <= -2 ? "action" : null), done: ["set"], lasts: (s) => s.boss?.act === "lap" || s.boss === null },
  },
  film: { seconds: 6, line: "Kick the arrow!" },
  // The partner only demonstrates the switch. The player finishes that lesson.
  deaf: (b) => b.act !== "flat" || !!b.x.trapped,
  seek: (b) => (b.act === "rev" || b.act === "dash" ? { after: 0.1, hot: true } : b.act === "flat" ? { after: 0.3 } : null),
  tips: { dash: [{ pic: "race-blade", line: "Kick the arrow!", sign: "flip" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "turbo-power", powerFilm: ["race-car"],
  pictures: ["race-blade", "race-car", "race-tires", "race-drum", "turbo-1", "turbo-dizzy"],
};
