import type { GameState } from "../../contract.ts";
import type { BossSigns } from "./types.ts";

/** A kick would send a planet to him now. */
const now = (s: GameState) => (s.target !== null && s.target < -1 ? "action" : null), full = (s: GameState) => (s.boss?.x.fed ?? 0) / 3;
export const blackhole: BossSigns = {
  hints: {
    unwind: { line: "Fly through the stars!", high: 1.4, low: true, arrow: "star-on", hand: "stick", done: ["unwind"], sign: "unwind" },
    planet: { line: "Feed him planets!", sign: "planet", high: 1.9, arrow: "planet-ring", hand: now, part: full, done: ["kicked", "taste"] },
    moon: { line: "Kick the moon open!", sign: "moon", high: 1.9, arrow: "planet-moon", hand: now, part: full, done: ["shell"] },
    behind: { line: "Fly behind the planet!", sign: "behind", high: 1.9, arrow: "planet-ring", hand: "stick", part: full, done: ["kicked", "taste"] },
    roll: { line: "Kick the planet!", sign: "roll", high: 1.9, arrow: "planet-ring", hand: (s) => (s.prop ? "action" : null), ball: true, done: ["propOff"] },
  },
  film: { seconds: 6, line: "Feed him three planets!" },
  deaf: () => true,
  seek: (b) => (b.act === "breathe" || b.act === "aim" || b.act === "hot" ? { after: 0.1, hot: true } : b.act === "woozy" ? { after: 0.1 } : { after: 1.5 }),
  tips: {
    gulp: [{ pic: "blackhole-1", line: "Fly away from him!", sign: "away" }, { pic: "planet-ring", line: "Feed him planets!", sign: "planet" }],
    crumbs: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "planet-sun", line: "No hot suns!", sign: "sun" }, { pic: "planet-ring", line: "Feed him planets!", sign: "planet" }],
  },
  power: "blackhole-power",
  pictures: ["planet-ring", "planet-blue", "planet-stripe", "planet-sun", "planet-moon", "bed", "bed-gold", "ball", "hand", "beads-off", "beads-on", "blackhole-1", "blackhole-2", "blackhole-dizzy", "lamine", "crook-sneak", "star-on"],
};
