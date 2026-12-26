/** What the display says and shows about Loud Larry and his stage. The pictures without words are in art/rocker.tsx. */
import type { GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

const speaker = (s: GameState) => (s.target !== null && s.target <= -2 ? "action" as const : null);
const open = (s: GameState) => (s.boss ? s.boss.x.open / Math.max(1, s.boss.x.n) : 0);

export const rocker: BossSigns = {
  hints: {
    turn: { line: "Turn it to Larry!", sign: "turn", high: 2.1, arrow: "rocker-box", hand: speaker, part: open, done: ["right"], lasts: (s) => s.boss?.act === "breath" },
    boom: { line: "Kick the speaker!", sign: "boom", high: 2.1, arrow: "rocker-box", hand: speaker, done: ["turn"] },
    crew: { line: "Stop him!", sign: "crew", high: 2.4, arrow: "crook-sneak", hand: (s) => (s.target !== null && s.target > 0 ? "action" : null) },
  },
  film: { seconds: 6, line: "Turn it to Larry!" },
  // Only his own voice makes him soft. A speaker can be kicked.
  deaf: (b) => b.act !== "dazed" && !b.x.aimed,
  seek: (b) => (b.act === "aim" || b.act === "slide" ? { after: 0.1, hot: true } : b.act === "dazed" ? { after: 0.3 } : null),
  tips: {
    roar: [{ pic: "rocker-box", line: "Turn it to Larry!", sign: "turn" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
    slide: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "rocker-box", line: "Turn it to Larry!", sign: "turn" }],
  },
  power: "rocker-power", powerFilm: ["rocker-box"],
  pictures: ["rocker-box", "rocker-turn", "rocker-1", "rocker-dizzy"],
};
