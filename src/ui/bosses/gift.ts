/** Words and signs of Grumpy Gift. The pictures: art/gift.tsx. */
import type { Boss } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

/** Only then a ball does something to him. */
const NOW = new Set(["guess", "dizzy"]);
const left = (b: Boss) => b.x.left ?? 3;
export const gift: BossSigns = {
  hints: {
    // He has just shut the lid, or a lesson runs: the sign goes along with his box.
    watch: { line: "Watch this box!", sign: "watch", high: 3.2 },
    // All boxes stand still. Where he is, the player has to say, so no hand taps for him.
    pick: { line: "Where is he?", done: ["found"], lasts: (s) => s.boss?.act === "guess" },
    // He has waited for so long that he opens the lid and waves.
    here: { line: "There! Kick him!", sign: "pick", high: 4, arrow: "gift-peep", hand: "action", done: ["found"], lasts: (s) => s.boss?.act === "guess" },
  },
  marks: { of: 3, at: (b) => Math.min(3, 4 - left(b)) },
  deaf: (b) => !NOW.has(b.act),
  seek: (b) => (b.act === "crouch" || b.act === "leap" ? { after: 0.1, hot: true } : { after: 1.2 }),
  tips: {
    snowball: [{ pic: "gift-peep", line: "Watch his box!", sign: "watch" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
    gift: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "gift-peep", line: "Watch his box!", sign: "watch" }],
  },
  power: "gift-power", powerFilm: ["gift-box", "gift-bow"],
  pictures: ["gift-box", "gift-peep"],
};
