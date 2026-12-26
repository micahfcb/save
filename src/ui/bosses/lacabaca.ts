import { PADS } from "../../worlds/songland.ts";
import type { BossSigns, OwnHint } from "./types.ts";

/** The next pad, with its own picture. */
const step = (id: string): OwnHint => ({ line: "Run onto this one!", sign: id, high: 1.7, arrow: `word-${id}`, hand: "stick", done: ["right", "tone"] });

/** Lacabaca sings, the pads light up, and the hero runs over them in the same order. */
export const lacabaca: BossSigns = {
  hints: {
    listen: { line: "Look and listen!", sign: "listen", high: 1.2, done: ["right"] },
    back: { line: "Sing it back!", sign: "back", high: 1.2, done: ["right"] },
    ...Object.fromEntries(PADS.map((id) => [id, step(id)])),
  },
  // He laughs at a ball until he has danced himself giddy.
  deaf: (b) => !(b.act === "woozy" || b.act === "dizzy" || (b.act === "jig" && b.t > 0.6)),
  seek: (b) => (b.act === "rev" || b.act === "drive" ? { after: 0.1, hot: true } : { after: 1.5 }),
  tips: { drive: [{ pic: "marker", line: "Leave the red road!", sign: "away" }, { pic: "lacabaca-1", line: "Wait beside the road!", sign: "wait" }] },
  power: "lacabaca-note", powerFilm: ["lacabaca-road"],
  pictures: ["word-la", "word-ca", "word-ba", "word-ka", "lacabaca-note", "bed-gold", "hand", "lamine", "star-on"],
};
