import type { BossSigns } from "./types.ts";

const guide = (sign: string, line: string, ids: number[]): BossSigns["hints"][string] => ({
  line, sign, high: 1.5, low: true, arrow: "marker",
  hand: s => s.grabs === "grab" && ids.includes(s.grabTarget ?? 0) ? "grab" : "stick",
});
export const weed: BossSigns = {
  hints: {
    water: guide("water", "Water the sunflower!", [-2,-3]),
    fill: guide("fill", "Refill at the spring!", [-4]),
    shoo: guide("shoo", "Shoo the snail!", [-6]),
  },
  marks: { of: 3, at: b => b.stage },
  deaf: b => b.act !== "dizzy" && b.act !== "shade",
  seek: b => b.act === "aim" ? { after: .1, hot: true } : { after: 1 },
  tips: { gust: [{ pic: "marker", line: "Grow a sunflower!", sign: "water" }, { pic: "marker", line: "Dodge the wind!", sign: "away" }] },
  power: "weed-power", powerFilm: [], pictures: ["weed-1"],
};
