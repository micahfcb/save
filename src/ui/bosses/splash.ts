/** Words and signs of Captain Splash and his pool. The pictures without words are in art/splash.tsx. */
import type { BossSigns } from "./types.ts";

export const splash: BossSigns = {
  hints: {
    fountain: { line: "Stand on the pump!", sign: "fountain", high: 1.9, low: true, arrow: "splash-pump", hand: "stick", done: ["gush"], lasts: (s) => s.idea?.parts[2]?.act === "rise" },
    pump: { line: "Stand on the pump!", sign: "pump", high: 1.9, low: true, arrow: "splash-pump", hand: "stick", done: ["pumpOn"] },
    // He stands on it and pumps already. Nothing on the ground can hurt him there.
    stay: { line: "Switch! He stays here!", sign: "stay", high: 2.9, arrow: "splash-pump", hand: "swap", done: ["stay"], lasts: () => true },
    second: { line: "Now the other pump!", sign: "second", high: 1.9, low: true, arrow: "splash-pump", hand: "stick", done: ["full"] },
    guard: { line: "Kick the pusher!", sign: "guard", high: 2.9, arrow: "crook-sneak", hand: (s) => (s.target !== null && s.target > 0 ? "action" : null), done: [] },
  },
  film: { seconds: 6, line: "Two pumps! Pop!" },
  // Only when he is flat does a ball do something to him.
  deaf: (b) => b.act !== "flop" && b.act !== "dizzy",
  seek: (b) => (b.act === "aim" || b.act === "lob" ? { after: 0.1, hot: true } : b.act === "flop" ? { after: 0.3 } : b.act === "fly" ? null : { after: 1.6 }),
  tips: {
    jet: [{ pic: "splash-pump", line: "Stand on the pump!", sign: "pump" }, { pic: "splash-pump", line: "Switch! He stays here!", sign: "stay" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
    balloon: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "splash-pump", line: "Now the other pump!", sign: "second" }],
  },
  power: "splash-power", powerFilm: ["splash-balloon"],
  pictures: ["splash-pump", "splash-full", "splash-flat", "splash-fountain", "splash-1", "splash-dizzy", "crook-sneak", "bed", "bed-gold", "ball", "sprinkle", "lamine"],
};
