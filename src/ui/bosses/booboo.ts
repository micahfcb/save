import type { BossSigns } from "./types.ts";

const guide = (sign: string, line: string, index?: number): BossSigns["hints"][string] => ({
  line, sign, high: 1.5, low: true, arrow: "marker",
  hand: s => s.grabs === "grab" && (index == null ? (s.grabTarget ?? 0) <= -2 : s.grabTarget === -2-index) ? "grab" : "stick",
});

export const booboo: BossSigns = {
  hints: {
    round: guide("round", "Match the circle!", 0),
    long: guide("long", "Find the long bandage!", 1),
    star: guide("star", "Match the star!", 2),
    plaster: guide("long", "Grab a bandage!"),
  },
  marks: { of: 3, at: b => b.stage },
  deaf: b => b.act !== "dizzy",
  seek: b => b.act === "cry" ? { after: .1, hot: true } : { after: 1 },
  tips: { tears: [{ pic: "marker", line: "Match the shape!", sign: "star" }, { pic: "marker", line: "Dodge the tears!", sign: "away" }] },
  power: "booboo-power", powerFilm: [],
  pictures: ["booboo-1"],
};
