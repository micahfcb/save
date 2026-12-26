/** Words and signs of Copycat. The pictures: art/copycat.tsx. */
import type { BossSigns } from "./types.ts";

const FINE = ["copy", "shine"];
export const copycat: BossSigns = {
  hints: {
    // In the waves: a bad guy who runs through the cream is dizzy.
    pie: { line: "Lead them through!", sign: "slip", high: 2, done: ["splat"] },
    // The hero walks on his side of the glass, and HE walks into the pie.
    lead: { line: "Into the pie!", sign: "lead", high: 2.4, arrow: "copycat-pie", hand: "stick", done: ["splat"] },
    other: { line: "Other way round!", sign: "other", high: 2.4, arrow: "copycat-pie", hand: "stick", done: ["splat"] },
    // The same, with the pie on his left.
    leadleft: { line: "Into the pie!", sign: "leadleft", high: 2.4, arrow: "copycat-pie", hand: "stick", done: ["splat"] },
    otherleft: { line: "Other way round!", sign: "otherleft", high: 2.4, arrow: "copycat-pie", hand: "stick", done: ["splat"] },
    // The footprints shine on the floor.
    stand: { line: "Stand here!", sign: "stand", high: 0.9, low: true, arrow: "marker", hand: "stick", done: ["splat"] },
    creamed: { line: "Kick him now!", sign: "kick", high: 4, arrow: "copycat-cream", hand: "action", done: ["ouch"], lasts: (s) => s.boss?.act === "cream" },
  },
  marks: { of: 4, at: (b) => Math.min(4, 5 - (b.x.left ?? 4)) },
  deaf: (b) => b.act !== "cream" && b.act !== "dizzy",
  seek: (b) => (b.act === "shine" ? { after: 0.1, hot: true } : FINE.includes(b.act) ? { after: 1.2 } : { after: 0.6 }),
  tips: { copycat: [{ pic: "copycat-pie", line: "He copies you!", sign: "lead" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "copycat-power", powerFilm: ["copycat-mirror"],
  pictures: ["copycat-pie", "copycat-glass", "copycat-cream"],
};
