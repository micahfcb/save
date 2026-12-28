/** Words and signs of Mister Blank. The pictures: art/blank.tsx. Every paint has its own shape, and the words name the shape. */
import type { BossSigns, OwnHint } from "./types.ts";

const NAMES = ["heart", "star", "drop", "leaf"] as const;
const each = (names: readonly string[], one: (n: string) => [string, OwnHint]): Record<string, OwnHint> => Object.fromEntries(names.map(one));
export const blank: BossSigns = {
  hints: {
    // In the waves: into the paint, then touch the bad guys.
    ...each(["heart", "star", "drop"], (n) => [`wade-${n}`, { line: "Step into the paint!", sign: `dip-${n}`, high: 0.6, low: true, arrow: `blank-${n}`, hand: "stick", done: ["dip"] }]),
    dye: { line: "Now touch them!", sign: "dye", high: 2, hand: "stick", done: ["dye"] },
    // With him: the puddle with one of his white shapes.
    ...each(["heart", "star", "drop"], (n) => [`dip-${n}`, { line: `Get the ${n} paint!`, sign: `dip-${n}`, high: 0.6, low: true, arrow: `blank-${n}`, hand: "stick", done: ["dip", "mix"] }]),
    ...each(["star", "drop"], (n) => [`mix-${n}`, { line: "Mix star and drop!", sign: `mix-${n}`, high: 0.6, low: true, arrow: `blank-${n}`, hand: "stick", done: ["mix"] }]),
    ...each(NAMES, (n) => [`paint-${n}`, { line: "Now touch him!", sign: `paint-${n}`, high: 4.1, arrow: `blank-${n}`, hand: "stick", done: ["color"], lasts: (s) => (s.boss?.x.paint ?? 0) > 0 && s.boss?.act !== "aim" }]),
    sponge: { line: "Kick the sponge away!", sign: "sponge", high: 4.1, arrow: "blank-2", hand: "action", done: ["sponge"] },
    glad: { line: "He is happy! Kick!", sign: "glad", high: 4.1, arrow: "blank-3", hand: "action", done: ["flood"], lasts: (s) => s.boss?.act === "glad" },
  },
  film: { seconds: 4.2, line: "Color him in!" },
  marks: { of: 3, at: (b) => b.stage },
  deaf: (b) => b.act !== "glad" && b.act !== "scrub" && b.act !== "dizzy",
  seek: (b) => (b.act === "aim" ? { after: 0.1, hot: true } : { after: 1 }),
  tips: { blot: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "blank-heart", line: "Paint, then touch!", sign: "paint-heart" }] },
  power: "blank-power", powerFilm: ["crook-sneak"],
  pictures: ["blank-1", "blank-2", "blank-3", ...NAMES.flatMap((n) => [`blank-${n}`, `blank-puddle-${n}`]), "blank-white", "blank-color", "blank-glad", "blank-sponge"],
};
