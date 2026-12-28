import type { BossSigns, OwnHint } from "./types.ts";

/** The thing that he wants, with its own picture: a ball sends it into the bowl. */
const kick = (id: string, line: string): OwnHint => ({ line, sign: id, high: 2, arrow: `food-${id}`, hand: "action", done: ["yum"], lasts: (s) => s.boss?.act === "ask" });

/** Slurp orders with pictures in a cloud over his head, and the hero kicks these things into his bowl. */
export const ramen: BossSigns = {
  hints: {
    egg: kick("egg", "Kick the egg!"),
    corn: kick("corn", "Kick the corn!"),
    onion: kick("onion", "Kick the onion!"),
    fish: kick("fish", "Kick the fish cake!"),
    // Which one it is, the player has to find out.
    this: { line: "What does he want?", done: ["yum"], lasts: (s) => s.boss?.act === "ask" },
    these: { line: "He wants all these!", done: ["yum"], lasts: (s) => s.boss?.act === "ask" },
  },
  // In between a ball only pats the bowl.
  deaf: (b) => !(b.act === "ask" || b.act === "dizzy"),
  seek: (b) => (b.act === "slosh" ? { after: 0.1, hot: true } : { after: 1.2 }),
  tips: {
    slosh: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "ramen-1", line: "Look at his picture!", sign: "look" }],
    sour: [{ pic: "ramen-1", line: "Look at his picture!", sign: "look" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "ramen-whip",
  pictures: ["food-egg", "food-corn", "food-onion", "food-fish", "food-bowl", "bed-gold", "ball"],
};
