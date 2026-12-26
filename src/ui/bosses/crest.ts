import type { BossSigns } from "./types.ts";

export const crest: BossSigns = {
  hints: { cord: { line: "Pull the cord!", sign: "cord", high: 3.1, arrow: "crest-cord", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["found", "decoy"] } },
  film: { seconds: 6, line: "Find his feet!" },
  marks: { of: 3, at: (b) => Math.min(3, 4 - (b.x.left ?? 3)) },
  deaf: (b) => b.act !== "found" && b.act !== "dizzy",
  // Nobody tells where he hides. Only when he looks out himself, or stands there.
  seek: (b) => (b.act === "crouch" || b.act === "charge" ? { after: 0.1, hot: true } : b.act === "found" ? { after: 0.4 } : b.act === "hid" && b.x.clue > 1 ? { after: 1 } : null),
  tips: { shove: [{ pic: "crest-hid", line: "Find his feet!", sign: "cord" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "crest-gust", powerFilm: ["crest-gust"],
  pictures: ["bed", "crest-hid", "crest-found", "crest-cord", "ball"],
};
